# Matrix AI — Implementation Plan

A pixel-accurate Claude.ai interface clone, reskinned as **Matrix AI**, powered by a local LM Studio server with a dedicated Node.js backend layer. AMOLED amber-glow aesthetic replaces Claude's warm ivory palette everywhere.

> [!IMPORTANT]
> All open questions resolved. Architecture updated with Matrix Server layer. Ready for execution.

---

## Architecture

### Request Flow

```
Phone / Browser
  ↓  Wi-Fi
Matrix Web App  (Vite :3000 dev / served by server in production)
  ↓  HTTP + SSE
Matrix Node.js Server  (:4000)
  │
  ├── Chat API             POST /api/chat/stream
  ├── Model discovery      GET  /api/models
  ├── Connection testing   POST /api/connection/test
  ├── Conversation API     GET/POST /api/conversations
  ├── Memory / context engine
  │
  ├──────────────→ Neon PostgreSQL (cloud)
  │                 ├── users
  │                 ├── conversations
  │                 ├── messages
  │                 ├── memory_blocks
  │                 ├── conversation_state
  │                 ├── projects
  │                 └── artifacts
  │
  └──────────────→ LM Studio (:1234)
                      ↓  OpenAI-compatible HTTP
                    Local LLM
```

> [!NOTE]
> **Inference is 100% local** (LM Studio → your hardware). Conversation data is stored in **your own Neon PostgreSQL database** — not sent to any AI provider.

### Development Flow
```
npm run dev        (Vite :3000  — React frontend, proxies /api → :4000)
npm run server     (Node  :4000 — Matrix Server, calls LM Studio :1234)
```

### Production / LAN Self-Hosted Flow
```
npm run build          (compiles React into server/public/)
npm start              (single Node process: serves React + /api/*)
Phone opens: http://192.168.x.x:4000
```

> [!IMPORTANT]
> In production, **only one port (4000) needs to be open** on the LAN. The Matrix Server serves the built React app as static files and handles all `/api/*` routes from the same process.

---

## Tech Stack Decision

| Layer | Choice | Reason |
|---|---|---|
| **Frontend Framework** | **Vite + React + TypeScript** | Component-level state, smooth drawer animations, hooks for streaming |
| **Styling** | **Vanilla CSS (CSS Variables + Modules)** | Full control, no Tailwind bloat, AMOLED gradients need precision |
| **Frontend Routing** | **React Router v6** | Clean SPA page routing for Projects, Artifacts, Customize |
| **Frontend State** | **Zustand** | Lightweight, no Redux boilerplate for chat/settings/sidebar state |
| **Frontend Storage** | **localStorage** | UI state, theme, non-sensitive prefs |
| **Backend Runtime** | **Node.js + TypeScript (tsx)** | Fast, native SSE/streaming, same language as frontend |
| **Backend Framework** | **Express.js** | Minimal, well-understood HTTP + SSE routing |
| **Server Database** | **Neon PostgreSQL** | Cloud-persisted conversations, memory blocks, projects, artifacts, and conversation state |
| **Database Driver** | **@neondatabase/serverless** | Server-side database access for all persistent Matrix data |
| **LLM Communication** | **OpenAI-compatible fetch + ReadableStream** | LM Studio's native protocol; server proxies SSE to client |
| **Icons** | **Lucide React** | Clean, minimal, matches Claude's icon language |
| **Fonts** | **Inter + Instrument Serif** | Claude's exact humanist sans + editorial serif stack |

---

## Design System

### AMOLED Color Palette (CSS Variables)

```css
/* Core AMOLED Canvas */
--bg-amoled:        #000000;
--bg-surface-1:     #0A0907;   /* deepest surface, sidebar */
--bg-surface-2:     #110E0B;   /* cards, modals */
--bg-surface-3:     #1A1510;   /* hover states, inputs */
--bg-surface-4:     #231B14;   /* subtle borders */

/* Amber Glow Orbs (radial aura layers) */
--glow-primary:     #C44C1E;   /* deep terracotta core */
--glow-secondary:   #E06738;   /* amber-copper mid ring */
--glow-highlight:   #F0894A;   /* warm gold tip */
--glow-outer:       #7A2808;   /* outer dark ember */

/* Text */
--text-primary:     #F5EDE4;   /* warm ivory white */
--text-secondary:   #A89A8A;   /* muted sand */
--text-tertiary:    #6B5C4E;   /* ghost text, placeholders */

/* User Bubble Gradient */
--bubble-user-from: #E06738;
--bubble-user-to:   #C44C1E;

/* Borders / Dividers */
--border-subtle:    rgba(255,255,255,0.06);
--border-medium:    rgba(255,255,255,0.10);

/* Accent */
--accent:           #E06738;
--accent-hover:     #F0894A;
--accent-muted:     rgba(224,103,56,0.15);
```

### Background Construction
Three layered techniques fused together:
1. **Base**: `background: #000000` — true AMOLED black.
2. **Ambient Orbs**: Two pseudo-element radial gradients — large copper/terracotta orb top-center/top-right, smaller dark ember bottom-left.
3. **Noise Texture Overlay**: CSS SVG base64 grain filter at 3% opacity — adds tactile depth without muddying the glow.

```css
.amoled-bg {
  background: #000000;
  position: relative;
}
.amoled-bg::before {
  content: '';
  position: fixed; inset: 0;
  background:
    radial-gradient(ellipse 80% 50% at 70% -10%, #C44C1E55 0%, transparent 65%),
    radial-gradient(ellipse 60% 40% at 0% 100%, #7A280822 0%, transparent 60%),
    radial-gradient(ellipse 40% 30% at 50% 110%, #E0673812 0%, transparent 50%);
  pointer-events: none; z-index: 0;
}
```

### Typography
```css
--font-sans:   'Inter', system-ui, sans-serif;
--font-serif:  'Instrument Serif', Georgia, serif;
```
- Logo / App Name → `font-serif`
- All UI labels, body, messages → `font-sans`
- Code blocks → `'JetBrains Mono', monospace`

---

## File & Folder Architecture

```
d:\Others\My_Projects\Matrix-AI\
│
├── ── SERVER ──────────────────────────────────────────────────
│
├── server/
│   ├── package.json           ← Node server deps (express, cors, tsx)
│   ├── tsconfig.json
│   └── src/
│       ├── index.ts           ← Express app entry, static serving in prod
│       ├── api/
│       │   ├── chat.ts        ← POST /api/chat/stream  (SSE proxy to LM Studio)
│       │   ├── models.ts      ← GET  /api/models       (fetches from LM Studio)
│       │   ├── connection.ts  ← POST /api/connection/test (ping + latency)
│       │   └── conversations.ts ← GET/POST /api/conversations (history + memory ops)
│       ├── ai/
│       │   └── lmstudio.ts       ← LM Studio adapter (all direct LM Studio calls live here)
│       ├── storage/
│       │   ├── db.ts             ← Neon PostgreSQL connection + pool
│       │   ├── conversations.ts  ← conversation & message queries
│       │   ├── memory.ts         ← memory block queries
│       │   ├── projects.ts       ← project queries
│       │   └── artifacts.ts      ← artifact queries
│       ├── context/
│       │   ├── contextBuilder.ts ← builds the full prompt context sent to LM Studio
│       │   ├── compaction.ts     ← triggers LLM-based memory compaction
│       │   └── retrieval.ts      ← selects relevant memory blocks for each request
│       └── middleware/
│           └── validation.ts     ← Request shape validation
│
├── ── FRONTEND ────────────────────────────────────────────────
│
├── public/
│   ├── favicon.ico
│   └── manifest.json          ← PWA manifest (mobile install support)
├── src/
│   ├── main.tsx
│   ├── App.tsx                ← Router shell
│   ├── styles/
│   │   ├── global.css         ← CSS variables, reset, AMOLED bg, fonts
│   │   ├── animations.css     ← Keyframes: glow pulse, slide, fade, shimmer
│   │   └── components.css     ← Reusable component base styles
│   ├── store/
│   │   ├── useChatStore.ts    ← Chat sessions, messages, streaming state
│   │   ├── useSettingsStore.ts ← userName, modelId, systemPrompt, temperature (no secrets)
│   │   ├── useProjectStore.ts ← Projects list & active project
│   │   └── useArtifactStore.ts ← Artifacts list & types
│   ├── api/
│   │   └── matrixServer.ts    ← Thin client: all calls go to Matrix Server /api/*
│   ├── components/
│   │   ├── layout/
│   │   │   ├── Sidebar.tsx         ← Full Claude sidebar replica
│   │   │   ├── SidebarItem.tsx     ← Nav item with icon + label + badge
│   │   │   ├── UserProfileBar.tsx  ← Bottom user pill + popover menu
│   │   │   └── TopBar.tsx          ← Mobile top bar: menu, model pill, new chat
│   │   ├── chat/
│   │   │   ├── ChatPage.tsx        ← Full chat view
│   │   │   ├── MessageList.tsx     ← Scrollable message feed
│   │   │   ├── MessageBubble.tsx   ← User + Assistant bubble variants
│   │   │   ├── MarkdownRenderer.tsx ← Claude-style markdown + code blocks
│   │   │   ├── InputBar.tsx        ← Bottom floating input with send btn
│   │   │   ├── ModelPill.tsx       ← Clickable model selector pill
│   │   │   └── ThinkingIndicator.tsx ← "Matrix is thinking..." pulse
│   │   ├── home/
│   │   │   ├── HomePage.tsx        ← Greeting + prompt starters
│   │   │   ├── GreetingHeader.tsx  ← Time-aware greeting headline
│   │   │   └── StarterChips.tsx    ← Quick prompt suggestion cards
│   │   ├── projects/
│   │   │   ├── ProjectsPage.tsx    ← Projects dashboard
│   │   │   ├── ProjectCard.tsx     ← Individual project card
│   │   │   └── NewProjectModal.tsx ← Create/edit project modal
│   │   ├── artifacts/
│   │   │   ├── ArtifactsPage.tsx   ← Artifacts dashboard
│   │   │   ├── ArtifactCard.tsx    ← Preview card per artifact
│   │   │   ├── ArtifactViewer.tsx  ← Full-screen artifact viewer
│   │   │   └── ArtifactFilterBar.tsx ← All/Yours/Shared + type filter
│   │   ├── customize/
│   │   │   ├── CustomizePage.tsx   ← Skills/Connectors/Plugins/Yours/Discover tabs
│   │   │   ├── SkillCard.tsx       ← Individual skill card with Add button
│   │   │   └── FeaturedBanner.tsx  ← Top featured banner card
│   │   ├── settings/
│   │   │   ├── SettingsModal.tsx   ← Full settings overlay (Claude-style)
│   │   │   ├── SettingsNav.tsx     ← Left nav: General, AI, Appearance...
│   │   │   ├── AISettingsPanel.tsx ← LM Studio config panel
│   │   │   │                         (Base URL, API Key, Model, Test btn)
│   │   │   └── AppearancePanel.tsx ← Theme toggle (AMOLED/Dark/Light)
│   │   └── ui/
│   │       ├── Button.tsx          ← Reusable button variants
│   │       ├── Input.tsx           ← Styled input/textarea
│   │       ├── Badge.tsx           ← Status/upgrade/label badges
│   │       ├── Modal.tsx           ← Base modal wrapper w/ backdrop
│   │       ├── Drawer.tsx          ← Slide-over drawer wrapper
│   │       ├── Tooltip.tsx         ← Hover tooltip
│   │       ├── Spinner.tsx         ← Loading spinner
│   │       └── Toast.tsx           ← Connection test result toast
│   └── pages/
│       ├── ChatRoute.tsx
│       ├── ProjectsRoute.tsx
│       ├── ArtifactsRoute.tsx
│       └── CustomizeRoute.tsx
├── index.html
├── vite.config.ts
├── tsconfig.json
└── package.json
```

---

## Phase-by-Phase Execution Plan

### Phase 0 — Project Bootstrap
- `npx create-vite@latest ./ --template react-ts`
- Install: `react-router-dom`, `zustand`, `lucide-react`, `marked`, `highlight.js`
- Configure `vite.config.ts` → `server: { host: '0.0.0.0', port: 3000 }` for LAN access
- Add Google Fonts link: Inter (300–700) + Instrument Serif + JetBrains Mono
- Add `manifest.json` for PWA mobile-install support

---

### Phase 1 — Design System & Global CSS
- Write all CSS variables (AMOLED palette, spacing, radii, shadows, z-layers)
- Build AMOLED background with radial gradient orbs + grain overlay
- Write keyframe animations:
  - `@keyframes glowPulse` — ambient orb breathing
  - `@keyframes slideInLeft/Right` — drawer & panel transitions
  - `@keyframes fadeUp` — message appearance
  - `@keyframes shimmer` — thinking indicator skeleton
  - `@keyframes thinkingDots` — animated "…" typing indicator
- Typography scale with `clamp()` for fluid responsive sizing

---

### Phase 0.5 — Matrix Server Bootstrap
- `cd server && npm init -y`
- Install: `express`, `cors`, `dotenv`, `tsx`, `typescript`, `@types/express`, `@types/node`, `eventsource-parser`, `@neondatabase/serverless`
- Create `server/.env`:
  ```
  DATABASE_URL=<your-neon-postgres-connection-string>
  LM_STUDIO_URL=http://localhost:1234
  LM_STUDIO_API_KEY=lm-studio
  PORT=4000
  ```
- Write `server/src/storage/db.ts`:
  - Neon PostgreSQL connection via `@neondatabase/serverless`
  - Run initial schema migration to create all tables:
    ```sql
    CREATE TABLE users (id UUID PRIMARY KEY, name TEXT, created_at TIMESTAMPTZ);
    CREATE TABLE conversations (id UUID PRIMARY KEY, user_id UUID, title TEXT, created_at TIMESTAMPTZ, updated_at TIMESTAMPTZ);
    CREATE TABLE messages (id UUID PRIMARY KEY, conversation_id UUID, role TEXT, content TEXT, sequence INT, created_at TIMESTAMPTZ);
    CREATE TABLE memory_blocks (id UUID PRIMARY KEY, conversation_id UUID, turn_start INT, turn_end INT, summary TEXT, importance INT, created_at TIMESTAMPTZ);
    CREATE TABLE conversation_state (conversation_id UUID PRIMARY KEY, summary TEXT, active_model TEXT, system_prompt TEXT, updated_at TIMESTAMPTZ);
    CREATE TABLE projects (id UUID PRIMARY KEY, user_id UUID, name TEXT, description TEXT, instructions TEXT, created_at TIMESTAMPTZ);
    CREATE TABLE artifacts (id UUID PRIMARY KEY, user_id UUID, conversation_id UUID, title TEXT, type TEXT, content TEXT, created_at TIMESTAMPTZ);
    ```
- Write `server/src/index.ts`:
  - Express app with `cors()` and `express.json()`
  - Mount `/api/chat`, `/api/models`, `/api/connection`, `/api/conversations` routers
  - In production mode: `app.use(express.static('../dist'))` + SPA fallback
- Write `server/src/ai/lmstudio.ts`:
  - `streamCompletion()` — pipes LM Studio SSE to Express `res` with `text/event-stream`
  - `fetchModels()` — GET `/v1/models` from LM Studio
  - `testConnection()` — timed ping to LM Studio health endpoint
  - `compactMessages()` — sends batch to LLM for memory summarization
- Write `server/src/context/contextBuilder.ts`:
  - Loads `conversation_state`, relevant `memory_blocks`, and recent `messages` from Neon
  - Assembles bounded context array sent to LM Studio on every request
- Add `package.json` root scripts:
  ```json
  "dev": "concurrently \"vite\" \"npm run server\"",
  "server": "tsx watch server/src/index.ts",
  "build": "vite build",
  "start": "node server/dist/index.js"
  ```
- Vite proxy config:
  ```typescript
  // vite.config.ts
  server: { host: '0.0.0.0', port: 3000, proxy: { '/api': 'http://localhost:4000' } }
  ```

---

### Phase 2 — Zustand Stores

**Chat store** (`useChatStore`):
```
sessions         ← list of conversations (fetched from Neon via server)
activeSessionId  ← currently open conversation
messages         ← messages for active session (fetched on open)
streamingState   ← is the model currently generating?
addMessage       ← appends to local state + POSTs to server
clearSession     ← clears local state
syncWithServer   ← pulls latest conversations from /api/conversations
```
Chat history is **not** browser-owned persistent storage. Zustand holds active session state only; all persistence is Neon via the server.

**Settings store** (`useSettingsStore`) — `localStorage` only:
```
userName         theme            fontSize
modelId          sidebarOpen      (other UI prefs)
```
No credentials, no secrets. Base URL + API key are set via the Settings panel but saved **to the server** (`data/server-config` / env), never to `localStorage`.

**`useProjectStore`**: project list fetched from `/api/projects`, CRUD synced to Neon.

**`useArtifactStore`**: artifact list fetched from `/api/artifacts`, `saveFromChat(messageId)` posts to Neon.

---

### Phase 3 — API Layer (Frontend Client + Server Adapter)

**Frontend thin client** (`src/api/matrixServer.ts`) — never touches LM Studio or Neon directly:
```typescript
// Chat
export async function* streamChat(sessionId: string, userMessage: string): AsyncGenerator<string>

// Models
export async function getModels(): Promise<Model[]>
export async function testConnection(): Promise<{ ok: boolean; latency: number }>

// Conversations
export async function getConversations(): Promise<Session[]>
export async function getConversation(sessionId: string): Promise<Session>
export async function createConversation(input: CreateConversationInput): Promise<Session>
export async function saveMessage(sessionId: string, message: Message): Promise<void>

// Memory
export async function getMemory(sessionId: string): Promise<MemoryBlock[]>
export async function clearMemory(sessionId: string): Promise<void>
```

**Server LM Studio adapter** (`server/src/ai/lmstudio.ts`) — the only file that knows LM Studio credentials:
```typescript
export async function* streamCompletion(messages, config): AsyncGenerator<string>
export async function fetchModels(config): Promise<Model[]>
export async function testConnection(config): Promise<{ ok: boolean; latency: number }>
export async function compactMessages(messages, config): Promise<string>
```
- Config (Base URL, API key) loaded from server `.env` — **never sent to browser**
- Streaming: server reads LM Studio SSE chunks and re-emits them to the client via `text/event-stream`
- Model list from `/v1/models` — **populates model pill and settings dropdown in real-time**

**Server context engine** (`server/src/context/`):
- `contextBuilder.ts` — for each new user message: loads `conversation_state` + relevant `memory_blocks` + recent `messages` from Neon → builds bounded context array → passes to LM Studio
- `compaction.ts` — when `messages.count > THRESHOLD`: batches oldest N messages → sends to LLM → saves returned summary as `memory_block` in Neon
- `retrieval.ts` — selects which memory blocks to include (prototype: recency; future: semantic similarity)

---

### Phase 4 — Sidebar (Claude Exact Layout)
**Desktop (≥768px)**: Fixed left sidebar, 260px wide, always visible  
**Mobile (<768px)**: Hidden by default, slides in from left as a Drawer

**Sidebar anatomy (top to bottom):**
1. Logo row: `matrix` (Instrument Serif) + panel collapse icon + search icon
2. `+ New` pill button (dark frosted surface, full width)
3. Nav items: **Projects**, **Artifacts**, **Code** (with badge), **Customize**
4. `──── Chats and tasks ────` divider with filter icon
5. Scrollable chat history list (bullet dots + truncated title)
6. **Bottom**: `UserProfileBar` → avatar circle + "Name · Local" + chevron + tray icon

**UserProfileBar Popover** (bottom-anchored):
- Email header
- Settings (with `Ctrl+Shift+,` shortcut tag)
- Language
- Get help
- ── divider ──
- Upgrade plan
- Get apps and extensions
- Learn more →
- ── divider ──
- Log out

---

### Phase 5 — Top Bar (Mobile Only)
- Hamburger icon (left) → opens Sidebar Drawer
- Model selector pill (center) → opens model picker bottom sheet
- New chat icon (right)

---

### Phase 6 — Home Page (New Chat Landing)
- Time-aware greeting: *"Good morning / afternoon / evening, [Name]"* — **[Name] pulled from `useSettingsStore.userName`; defaults to `"there"` until set**
- Large editorial headline: *"What's on your mind today?"* (Instrument Serif, 2.4rem, warm ivory)
- Floating input card (glass surface, full width, bottom-fixed on mobile):
  - `@` attachment icon (left)
  - Auto-expanding textarea
  - Send button (glowing amber circle `#E06738`, `↑` arrow)
- Quick-starter horizontal scroll chips (brainstorm/chat focused):
  - 💡 "Brainstorm an idea with me"
  - 🗺️ "Help me plan something"
  - ✍️ "Write something together"
  - 🔍 "Help me think this through"
  - 💬 "Let's have a deep conversation"
  - 📝 "Summarize or explain this"
  - Frosted glass dark cards with spark icon

---

### Phase 7 — Chat View
**Message List:**
- User messages: Right-aligned rounded capsules with amber gradient (`#E06738 → #C44C1E`)
- AI messages: Left-aligned on raw AMOLED canvas with glowing amber orb avatar
- Markdown rendered with `marked.js`: headings, bold, italic, lists, blockquotes
- Code blocks: Dark frosted surface, `JetBrains Mono`, syntax highlighting (`highlight.js`), copy button top-right
- Action row per AI message: Copy, Regenerate, Like, Dislike, **"Save as Artifact"** icons (appear on hover/tap)
  - **"Save as Artifact"** → opens a quick modal: set title, pick type (`Code`, `Document`, `Note`), confirm → saved to `useArtifactStore`

**Thinking Indicator:**
- Glowing amber orb (breathing `glowPulse` animation)
- Randomly cycles through a **verb** every ~1.8s while streaming, displayed as *"[Verb]…"*
- Verb rotates with a smooth `fadeUp` crossfade between words

**Full Thinking Verb Pool** (randomly sampled, categorized):

```typescript
// src/components/chat/ThinkingIndicator.tsx
export const THINKING_VERBS = [
  // Whimsical & Slang
  'Flibbertigibbeting', 'Hullaballooing', 'Discombobulating', 'Booping',
  "Beboppin'", 'Boogieing', 'Canoodling', 'Lollygagging', 'Razzmatazzing',
  'Boondoggling', 'Shenaniganing', 'Kerfuffling', 'Befuddling',
  'Flummoxing', 'Recombobulating',

  // Science & Biology
  'Photosynthesizing', 'Crystallizing', 'Ionizing', 'Nebulizing',
  'Nucleating', 'Osmosing', 'Quantumizing', 'Precipitating',
  'Sublimating', 'Synthesizing',

  // Culinary & Kitchen
  'Baking', 'Brewing', 'Caramelizing', 'Sautéing', 'Marinating',
  'Simmering', 'Fermenting', 'Kneading', 'Zesting',

  // Cerebral / Thinking
  'Cogitating', 'Contemplating', 'Pondering', 'Inferring',
  'Deliberating', 'Ideating', 'Ruminating', 'Musing',
  'Cerebrating', 'Doodling',

  // Dance & Movement
  'Moonwalking', 'Gallivanting', 'Shimmying', 'Skedaddling',
  'Frolicking', 'Pirouetting', 'Sashaying', 'Jitterbugging',

  // Magic & Esoteric
  'Prestidigitating', 'Conjuring', 'Transmuting', 'Divining',

  // Practical / Tech
  'Computing', 'Analyzing', 'Processing', 'Calculating',
  'Bootstrapping', 'Compiling', 'Generating',
] as const;
```

**Component logic**: `useEffect` interval picks a new random verb every `1800ms`, cross-fades via CSS `opacity` + `translateY` keyframe. Resets and stops cleanly when streaming ends.

**Bottom Input Bar (Floating):**
- Glass-morphic dark pill hugging bottom with safe-area inset for mobile notch
- `@` icon → attachment/context (future)
- Auto-expand `<textarea>` (max 6 lines, then scroll)
- Model pill chip: **live model name from LM Studio** (e.g., `Llama 3.1 8B • Local ▾`) — falls back to `"No model • Configure"` if not connected
- Glowing amber circular send button → transforms to stop `◼` while streaming

---

### Phase 8 — Projects Page
- Top bar: "Projects" title (Instrument Serif, 1.8rem) + Search icon + Sort icon + "New project" button
- **Empty state**: Claude's exact minimal SVG icon + "Looking to start a project?" + subtitle + "New project" button
- **Populated state**: Responsive grid of frosted-glass project cards with:
  - Project name, description, conversation count, last modified date
  - Hover: Subtle amber glow border + options menu (3-dot)
- **New Project Modal**: Name field, description, system instructions textarea, confirm button

---

### Phase 9 — Artifacts Page
- Top bar: "Artifacts" (Instrument Serif) + Search + Grid/List toggle + "All types ▾" filter + "New artifact" button
- Filter tab row: `All` | `Yours` | `Shared with you`
- **Empty state**: Claude's exact SVG icon + "What will you build with artifacts?" + CTA button
- **Artifact Card** (glass surface):
  - Type badge (`Code`, `Document`, `Component`) with icon
  - Title, description preview, date
  - Preview thumbnail / icon
  - Hover → glow border, "Open" / "Delete" buttons
- **Artifact Viewer** (full page or slide panel):
  - For `code`: syntax-highlighted editor-style view with copy button
  - For `document`: rich markdown preview
  - For `component`: sandboxed iframe preview

---

### Phase 10 — Customize Page (Skills / Plugins)
- Tab bar: `Skills` | `Connectors` | `Plugins` | `Yours` | `Discover`
- **Featured Banner Card**: Large frosted glass card with amber accent left border, title, description, and `Add` button
- **"For you" Grid**: 2-column card grid (mobile: 1-column):
  - Skill icon, name, description, source label, install count
  - `+` Add button (toggles to ✓ green check when added)
- **Yours Tab**: Lists installed/active skills with toggle switches
- **Search bar** with filter and sort icons

---

### Phase 11 — Settings Modal (Full Claude Replica + Matrix AI Extensions)
**Left Nav Sections:**
- General
- **AI Configuration** ← Matrix AI custom panel
- Appearance
- Notifications
- Privacy & Security

**AI Configuration Panel (custom Matrix AI additions):**

| Field | Component |
|---|---|
| Server Base URL | Text input with `http://` prefix placeholder |
| API Key | Password input with show/hide toggle |
| Model | Dropdown (auto-populated from `/v1/models`) OR manual text input |
| Temperature | Slider `0.0 → 2.0` with live value display |
| System Prompt | Multiline textarea |
| **Test Connection** | Filled amber button → runs ping → status badge |

**Test Connection Result:**
- ✅ `Status: 200 OK · 142ms` (green badge, slide-in toast)
- ❌ `Connection failed: ECONNREFUSED` (red badge)

**Appearance Panel:**
- Theme: `AMOLED Black` (default) | `Dark Charcoal` | `Light Paper`
- Font size slider

---

### Phase 12 — Infinite Memory Management System

Matrix AI uses a **3-tier memory architecture** backed by Neon PostgreSQL to give the model unlimited recall without hitting context limits.

#### Three-Tier Memory Flow

```
TIER 1 — Persistent Raw History (Neon: messages table)
────────────────────────────────────────────────────────
Every message permanently stored in Neon.
User can scroll through the full conversation history.
Original turns are NEVER deleted, even after compaction.

                          ↓

TIER 2 — Compacted Memory (Neon: memory_blocks table)
────────────────────────────────────────────────────────
Older conversation segments are summarized by the LLM
into dense MemoryBlock records stored in Neon.
The original messages remain intact in the messages table.

                          ↓

TIER 3 — Live Model Context (constructed per-request)
────────────────────────────────────────────────────────
Matrix dynamically reconstructs context sent to LM Studio:

  System Prompt
  + Relevant Memory Blocks  (from memory_blocks)
  + Recent Raw Messages     (from messages, sliding window)
  + Current User Message
```

#### Neon Schema

```sql
-- conversations
id UUID PRIMARY KEY, user_id UUID, title TEXT,
created_at TIMESTAMPTZ, updated_at TIMESTAMPTZ

-- messages
id UUID PRIMARY KEY, conversation_id UUID,
role TEXT, content TEXT, sequence INT, created_at TIMESTAMPTZ

-- memory_blocks
id UUID PRIMARY KEY, conversation_id UUID,
turn_start INT, turn_end INT,
summary TEXT, importance INT, created_at TIMESTAMPTZ

-- conversation_state
conversation_id UUID PRIMARY KEY, summary TEXT,
active_model TEXT, system_prompt TEXT, updated_at TIMESTAMPTZ
```

#### Context Construction (per request)
```typescript
// server/src/context/contextBuilder.ts
const state   = await getConversationState(sessionId);    // Neon
const memory  = await getRelevantMemoryBlocks(sessionId); // Neon: retrieval.ts
const recent  = await getRecentMessages(sessionId, 40);   // Neon: last 40 raw

const context = [
  { role: 'system', content: state.system_prompt },
  ...memory.map(b => ({
    role: 'system',
    content: `[Memory Turns ${b.turn_start}–${b.turn_end}]:\n${b.summary}`
  })),
  ...recent,
  { role: 'user', content: currentUserMessage },
];
// → sent to LM Studio
```

#### Compaction Trigger (`server/src/context/compaction.ts`)
- Fires when `messages.count > COMPACTION_THRESHOLD` (default: **40**)
- Oldest 20 messages batched → sent to LLM with system prompt:
  ```
  "Summarize the following conversation segment into a dense, factual
  memory block. Preserve names, decisions, preferences, goals, and key
  facts. Write in third person. Be concise but complete."
  ```
- Returned summary → inserted into `memory_blocks` table in Neon
- Example block:
  ```
  Turns 1–20:
  The user is building Matrix AI, a mobile-first local LLM interface
  using a PC-hosted Matrix Server and LM Studio. The project uses a
  Claude-inspired interface, AMOLED amber styling, streaming responses,
  and persistent conversation memory backed by Neon PostgreSQL.
  ```
- Raw messages remain in `messages` table — they're just no longer
  included in the live context window for those turn ranges.

#### Memory Retrieval (`server/src/context/retrieval.ts`)
- **Prototype**: selects most recent memory blocks + conversation summary
- **Future** (no schema change needed): semantic similarity search against block summaries

#### UI Indicators
- **"🧠 Memory active"** amber badge in chat header when `memory_blocks.length > 0`
- Clicking opens **Memory Panel** (slide drawer) showing:
  ```
  Memory Block · Turns 1–20
  [summary text]

  Memory Block · Turns 21–40
  [summary text]
  ```
- Panel actions: **View** (read summary) | **Clear memory** (removes compacted blocks from Neon; raw messages remain)
- **"Compacting memory…"** toast shown at top during compaction

#### Storage Ownership
```
Neon PostgreSQL (cloud, user-owned):
  ✓ conversations    ✓ messages
  ✓ memory_blocks    ✓ conversation_state
  ✓ projects         ✓ artifacts

browser localStorage:
  ✓ theme            ✓ font size
  ✓ sidebar state    ✓ selected model
  ✓ user display name
```

---

### Phase 13 — Animations & Micro-Interactions
| Interaction | Animation |
|---|---|
| Sidebar open/close | `translateX(-260px → 0)` with spring ease |
| Message arrive | `translateY(12px) opacity:0 → translateY(0) opacity:1` |
| Send button press | Scale pulse `1 → 0.92 → 1.05 → 1` |
| AMOLED orbs | Slow `glowPulse` breathing on page background |
| Thinking indicator | Orb glow + trailing dot animation |
| Modal open | Backdrop `opacity` fade + content `scale(0.96→1) translateY(8px→0)` |
| Toast notification | Slide up from bottom, auto-dismiss after 3s |
| Hover on nav items | Background fill `opacity: 0 → 0.08` + amber left border flash |
| Chat history hover | Subtle glow on item row |
| Quick chip hover | Amber border glow + scale `1 → 1.02` |

---

### Phase 14 — Mobile Optimization
- `viewport-fit=cover`, `safe-area-inset-bottom` padding on input bar
- PWA manifest with `display: standalone`, `theme_color: #000000`, `background_color: #000000`
- Touch-optimized tap targets (minimum 44×44px)
- Rubber-band message scroll behavior
- Bottom sheet model picker for mobile (instead of dropdown)
- `overscroll-behavior: none` on root to prevent pull-to-refresh interfering

---

### Phase 15 — LAN Access Configuration
- `vite.config.ts` → `server: { host: '0.0.0.0', port: 3000 }`
- LM Studio → Enable network access, bind to `0.0.0.0:1234`
- Settings panel instructions card: *"Connect from phone: http://[YOUR-PC-IP]:3000"*
- Auto-detect local IP via backend or manual entry in Settings

---

### Phase 16 — UI Polish, Layout Alignment, Sidebar Controls & Profile Dashboard

Addressing all 10 user-tested bugs and design refinements:

1. **Header & Title Editing**:
   - Add inline edit trigger (`<Pencil>` icon) on sidebar chat rows with Enter/blur commit.
   - Introduce subtle sticky chat header showing active session title with edit capability.
   - Synchronize title changes via `PATCH /api/conversations/:id`.

2. **Stationary Overlay Sidebar & Fluid Drag-to-Resize**:
   - Sidebar overlays desktop canvas as an independent panel (position: fixed; z-index: 40;) with zero horizontal shifting of the main application viewport.
   - Fluid drag-to-resize on right edge, clamped strictly between 260px and 33.33vw (window.innerWidth / 3).

3. **0ms Optimistic Chat Deletion**:
   - Remove network wait before UI state update in `useChatStore.ts`.
   - Filter `sessions` instantly in local state and fire background `DELETE /api/conversations/:id`.

4. **Desktop Sidebar Collapse & Mobile Auto-close**:
   - Add `desktopSidebarCollapsed` in `useSettingsStore.ts`.
   - Toggle desktop sidebar to `0px` with floating reopen button (`<PanelLeftOpen />`).
   - Immediately close mobile drawer synchronously on session selection.

5. **Top Matrix Brand Header Polish**:
   - Increase header height to 58px with refined letter-spacing and glowing cube proportions.

6. & 7. **General Profile Personalization & Save Changes**:
   - Add User Name, Handle (`@handle`), Bio/Persona description textarea, and Avatar picker.
   - Provide explicit **"Save Changes"** button with slide-in toast confirmation.

8. **Dedicated User Profile Dashboard**:
   - Replica of reference design:
     - Header: Centered avatar, Name, Handle (`@kishan-1 · Free`).
     - 4 KPI Stat Cards: `Lifetime tokens` (156.4M), `Peak tokens` (62.9M), `Current streak` (0 days), `Longest streak` (3 days).
     - 52-Week Token Activity Heatmap (7 rows × 52 columns) with `Daily | Weekly | Cumulative` view modes.
     - Interactive click-to-backdate popover to log or adjust past activity dates like GitHub contributions.
     - Two-column bottom section: `Activity insights` and `Most used plugins`.
   - Linked via sidebar bottom `UserProfileBar` (`activeTab = 'profile'`).

9. & 10. **Center-Axis Alignment of InputBar, Messages, and HomePage**:
   - Adjust `InputBar` fixed coordinates to `left: var(--sidebar-width)` on desktop (and `0` when collapsed/mobile).
   - Constrain `InputBar`, `MessageList`, and `HomePage` to identical `max-width: 768px; margin: 0 auto;`.
   - Align greeting chips and chat message bubbles symmetrically along the main viewport center.

---

## Feature Summary Table

| Feature | Scope |
|---|---|
| Claude sidebar layout | ✅ Pixel-accurate |
| AMOLED amber glow background | ✅ Custom |
| Projects dashboard | ✅ Full CRUD |
| Artifacts dashboard | ✅ Full CRUD + viewer |
| Customize (Skills/Plugins) | ✅ UI replica |
| Settings modal (full) | ✅ + LM Studio config |
| Chat with LM Studio | ✅ SSE streaming |
| Markdown + code rendering | ✅ |
| Mobile-first responsive | ✅ PWA-ready |
| LAN server access | ✅ |
| Persistent storage (Neon PostgreSQL) | ✅ Cloud, user-owned |
| Message copy/regenerate | ✅ |
| Model selector (live from API) | ✅ |
| Test Connection button | ✅ |
| Typing / thinking animation | ✅ |
| Chat history with auto-titles | ✅ |
| User profile + popover menu | ✅ |
| Inline chat title editing | 🔄 In Progress (Phase 16) |
| Expandable 300px sidebar & desktop collapse | 🔄 In Progress (Phase 16) |
| Instant 0ms optimistic chat deletion | 🔄 In Progress (Phase 16) |
| Profile Dashboard (KPIs, Heatmap, Backdating) | 🔄 In Progress (Phase 16) |
| Centered & aligned InputBar / Chat Stream | 🔄 In Progress (Phase 16) |

---

## Resolved Design Decisions

| Question | Answer |
|---|---|
| User display name | Pulled from Settings → Profile Name field; defaults to *"there"* |
| Default model pill | Live from LM Studio `/v1/models`; shows *"No model • Configure"* if not connected |
| Quick starter chips | Brainstorm / plan / write / think-through focused (chat-first, no coding for now) |
| Save as Artifact | ✅ Manual "Save as Artifact" button on each AI message action row |
| Memory management | ✅ Infinite — Neon-backed 3-tier: raw history + LLM compaction + bounded context window |

---

## Verification Plan

- **Dev Server**: `npm run dev` → test on PC browser + phone browser over Wi-Fi
- **LM Studio**: Connect, fetch model list, stream a real response end-to-end
- **Mobile Chrome/Safari**: Verify layout, safe area, drawer animations, keyboard behavior
- **Test Connection**: Validate success and failure states with different URLs
- **PWA Install**: Test "Add to Home Screen" on Android Chrome for native-feel install
