# Matrix AI — Bug Tracker & Resolution Log

This document tracks all **ongoing** and **resolved** bugs encountered during the development, testing, and deployment of **Matrix AI**. Every entry documents the exact symptom, root cause analysis, and the specific resolution implemented.

---

## 📊 Status Dashboard

| Total Logged | 🟡 Ongoing Bugs | 🟢 Resolved Bugs | 🔴 Critical / Blocker |
| :---: | :---: | :---: | :---: |
| 23 | 3 | 20 | 0 |

---

## 🟡 Ongoing Bugs

> *Active issues currently under investigation or scheduled for resolution.*

| Bug ID | Date Logged | Severity | Component | Summary | Status |
|---|---|---|---|---|---|
| BUG-021 | 2026-09-18 | Medium | Chat / AutoScroll | Streaming auto-scroll overrides manual scroll-up inspection | 🟡 In Progress |
| BUG-022 | 2026-09-18 | Medium | Projects & Artifacts / UX | Deleting projects/artifacts lacks safety confirmation modal | 🟡 Backlog |
| BUG-023 | 2026-09-18 | Low | Connectivity / Diagnostics | Disconnected LM Studio generates raw HTTP error rather than actionable UI alert | 🟡 Backlog |

### [BUG-021] Streaming auto-scroll overrides manual scroll-up inspection
- **Date Logged**: 2026-09-18
- **Severity**: Medium
- **Component**: Chat / MessageList (`MessageList.tsx`)
- **What Is the Bug? (Symptom & Root Cause)**:
  - **Symptom**: When an assistant message is streaming a long answer, manually scrolling up to read the top of the answer or previous turns causes the viewport to jump back to the bottom on every token.
  - **Root Cause**: `useEffect` unconditionally invokes `bottomRef.current?.scrollIntoView({ behavior: 'smooth' })` on every `streamingContent` update without detecting whether the user has scrolled away from the bottom anchor.
- **Status**: 🟡 In Progress / Scheduled

### [BUG-022] Instant unconfirmed deletion of Projects and Artifacts
- **Date Logged**: 2026-09-18
- **Severity**: Medium
- **Component**: Projects & Artifacts / UI (`ProjectsPage.tsx`, `ArtifactsPage.tsx`)
- **What Is the Bug? (Symptom & Root Cause)**:
  - **Symptom**: Clicking the trash icon on any project or artifact card immediately deletes the record without an "Are you sure?" confirmation dialog.
  - **Root Cause**: The delete handler directly calls `deleteProject(id)` / `deleteArtifact(id)` without a modal or popover confirmation gate.
- **Status**: 🟡 Backlog / Scheduled

### [BUG-023] Disconnected LM Studio generates raw HTTP error rather than actionable UI alert
- **Date Logged**: 2026-09-18
- **Severity**: Low
- **Component**: Connectivity / Diagnostics (`useChatStore.ts`, `InputBar.tsx`)
- **What Is the Bug? (Symptom & Root Cause)**:
  - **Symptom**: If the local LM Studio instance is closed, sending a prompt throws a raw `Failed to fetch` or `ECONNREFUSED` error in the UI.
  - **Root Cause**: Streaming error handler renders the raw error string without an actionable prompt or shortcut to open Settings → Test Connection.
- **Status**: 🟡 Backlog / Scheduled

---

## 🟢 Resolved Bugs

> *Closed issues with documented root cause analysis and verified fixes.*

| Bug ID | Date Resolved | Severity | Component | Issue Description | Resolution Summary |
|---|---|---|---|---|---|
| BUG-001 | 2026-09-17 | Medium | Server / AI Adapter | `eventsource-parser` v3 signature mismatch | Updated `createParser` to `{ onEvent }` config object |
| BUG-002 | 2026-09-17 | Medium | Chat / Sidebar | No Edit button to rename conversation title | Added hover pencil button in sidebar + sticky top chat header |
| BUG-003 | 2026-09-17 | Low | Layout / Sidebar | Sidebar width (260px) cramped | Expanded `--sidebar-width` to 300px |
| BUG-004 | 2026-09-17 | Medium | Chat Store / UX | Delayed chat deletion | Implemented 0ms optimistic local state filtering |
| BUG-005 | 2026-09-17 | Medium | Layout / Sidebar | Desktop collapse blocked, mobile drawer did not auto-close | Removed `!important` CSS rule, added `desktopSidebarCollapsed` state and synchronous mobile drawer closing |
| BUG-006 | 2026-09-17 | Low | Styling / Branding | Matrix top brand header felt cramped | Expanded header height to 58px with relaxed letter spacing |
| BUG-007 | 2026-09-17 | Medium | Settings / Profile | Missing "Save Changes" button in Settings | Built `GeneralProfilePanel` with explicit Save Changes button and toast |
| BUG-008 | 2026-09-17 | High | Profile / Personalization | Lack of personal bio, handle, and avatar customization | Added Username/Handle and Bio fields stored in settings and context |
| BUG-009 | 2026-09-17 | High | Profile / Dashboard | Missing dedicated Profile Page with activity heatmap | Built `ProfilePage.tsx` with 4 KPI cards, 52-week heatmap, and backdating |
| BUG-010 | 2026-09-17 | High | Layout / Chat | Floating InputBar off-center by ~150px | Dynamic `left: var(--sidebar-width)` on desktop, 0 when collapsed |
| BUG-011 | 2026-09-17 | High | Layout / Chat | Message stream and starter chips misaligned with input bar | Standardized `max-width: 768px; margin: 0 auto;` across containers |
| BUG-012 | 2026-09-17 | High | Settings / Theme | Theme buttons (AMOLED vs Charcoal) did not switch colors | Bound `[data-theme]` to root DOM with dedicated charcoal tokens (`#161412`) |
| BUG-013 | 2026-09-17 | Medium | Settings / Typography | Font size slider (13px–19px) did not scale text | Synchronized `document.documentElement.style.fontSize` & `--chat-font-size` |
| BUG-014 | 2026-09-17 | Medium | Layout / Sidebar | Sidebar width cramped on wide displays | Expanded `--sidebar-width` to 360px matching user bracket specification |
| BUG-015 | 2026-09-17 | Medium | Navigation / Search | Sidebar top Search icon was inert | Created `SearchModal.tsx` with real-time query filtering and `Ctrl+K` hotkey |
| BUG-016 | 2026-09-17 | High | Layout / Sidebar | Sidebar shifted/reflowed main window & was not resizable | Converted desktop sidebar to fixed overlay, decoupled main viewport, and added draggable resize handle with double-click reset |
| BUG-017 | 2026-09-17 | Medium | Settings / Persona | Missing persona save action & outdated Tier branding | Added Save Persona button + toast & rebranded to Ultra Premium Tier 👑 |
| BUG-018 | 2026-09-17 | High | Chat / Formatting & Versions | Unformatted AI responses & missing response version navigation | Injected Markdown directives, enhanced typography spacing, and added Back/Forward version switcher |
| BUG-019 | 2026-09-17 | Medium | Chat / User Bubbles | Missing Copy & Inline Edit triggers on user prompt bubbles | Added hover action bar with `<Copy>` & `<Pencil>` triggers + inline editing form |
| BUG-020 | 2026-09-17 | High | Chat / Regeneration | Regenerate button appended duplicate prompt turns to history | Implemented in-place retry deleting last assistant message on server and replacing in-place |

### [BUG-002] Missing conversation title rename trigger
- **Root Cause**: Chat titles were auto-generated with no inline edit affordance.
- **Resolution**: Added `<Pencil>` hover trigger on sidebar items and an inline `<input>` that commits on Enter or blur. Also introduced a sticky top chat header with inline rename.
- **Files Modified**: `src/components/layout/Sidebar.tsx`, `src/components/chat/MessageList.tsx`, `src/store/useChatStore.ts`.

### [BUG-003] Cramped sidebar width
- **Root Cause**: Sidebar width was fixed at `260px`, cramping chat titles and navigation labels.
- **Resolution**: Updated `--sidebar-width` to `300px` in `src/styles/global.css` and adjusted internal container padding.

### [BUG-004] High latency on chat deletion
- **Root Cause**: `deleteSession` awaited the Neon cloud DB DELETE query before updating Zustand array.
- **Resolution**: Implemented 0ms optimistic deletion: updated Zustand `sessions` immediately, then executed the backend network query in the background.

### [BUG-005] Desktop collapse disabled and mobile drawer selection lag
- **Root Cause**: Desktop sidebar CSS had `display: flex !important` and mobile chat selection awaited network fetching before closing drawer.
- **Resolution**: Added `desktopSidebarCollapsed` state, smooth CSS transitions (`.desktop-sidebar.collapsed`), floating `<PanelLeftOpen />` reopen button, and synchronous `setSidebarOpen(false)` on item clicks.

### [BUG-006] Cramped Matrix brand header
- **Root Cause**: Sidebar top header was locked to 40px with 6px padding.
- **Resolution**: Increased header minHeight to 58px, increased logo cube to 22px, and refined `matrix` editorial typography.

### [BUG-007 & BUG-008] Incomplete General Profile & missing Save Changes
- **Root Cause**: Settings only had an uncontrolled single name input without bio, handle, or explicit save action.
- **Resolution**: Built `GeneralProfilePanel` with Display Name, `@handle`, Bio/Persona description textarea, and an explicit **"Save Changes"** button with a slide-in confirmation toast.

### [BUG-009] Dedicated Profile Page & activity heatmap missing
- **Root Cause**: No dedicated profile view existed in the application.
- **Resolution**: Created `src/components/profile/ProfilePage.tsx` featuring Avatar, Name, Handle (`@kishan-1 · Free`), 4 KPI cards (Lifetime tokens, Peak tokens, Current streak, Longest streak), 52-week activity heatmap with Daily/Weekly/Cumulative views, click-to-backdate popover, and Activity insights.

### [BUG-010 & BUG-011] Layout misalignment & off-center InputBar
- **Root Cause**: `InputBar` used fixed `left: 0; right: 0;` across the entire 1920px screen width instead of factoring in the 300px sidebar, causing a ~150px off-center discrepancy relative to the main viewport.
- **Resolution**: Set `InputBar` desktop left to `var(--sidebar-width)` (and `0` when collapsed or mobile), and enforced `max-width: 768px; margin: 0 auto;` on `HomePage`, `MessageList`, and `InputBar`.

### [BUG-012] Theme selection inert ("AMOLED Black" vs "Dark Charcoal")
- **Date Logged**: 2026-09-17
- **Date Resolved**: 2026-09-17
- **Severity**: High
- **Component**: Settings / Theme Engine (`useSettingsStore.ts`, `global.css`, `App.tsx`)
- **What Was the Bug? (Root Cause)**:
  `theme` in Zustand was only used to toggle an active border style on the button inside `SettingsModal.tsx`. It was never written to `document.documentElement` as a DOM attribute (`data-theme`), and no CSS tokens existed for Dark Charcoal.
- **How Was It Resolved?**:
  1. Defined full `[data-theme='dark']` CSS variables in `src/styles/global.css` with charcoal surfaces (`#161412`, `#1E1B18`, `#27231F`, `#322D28`, `#3E3731`).
  2. Updated `setTheme` in `useSettingsStore.ts` and added a `useEffect` in `App.tsx` to set `document.documentElement.setAttribute('data-theme', theme)`.
- **Files Modified**: `src/styles/global.css`, `src/store/useSettingsStore.ts`, `src/App.tsx`.
- **Verification Performed**: Automated browser subagent selected "Dark Charcoal" and verified DOM attribute `data-theme="dark"` and background change to `#161412`, then toggled back to "AMOLED Black" verifying `#000000`.

### [BUG-013] Font size slider not scaling text
- **Date Logged**: 2026-09-17
- **Date Resolved**: 2026-09-17
- **Severity**: Medium
- **Component**: Settings / Typography (`useSettingsStore.ts`, `MarkdownRenderer.tsx`, `MessageBubble.tsx`)
- **What Was the Bug? (Root Cause)**:
  Font size was previously applied as an inline style on an outer `div`, but all child markdown elements, code blocks, and chat bubbles used `rem` units based on the root HTML font size. Changing the slider did not propagate to the typography.
- **How Was It Resolved?**:
  1. Bound `fontSize` directly to `document.documentElement.style.fontSize = `${fontSize}px`` and `--chat-font-size: ${fontSize}px`.
  2. Explicitly referenced `var(--chat-font-size, 15px)` in `MarkdownRenderer.tsx` and `MessageBubble.tsx`.
- **Files Modified**: `src/styles/global.css`, `src/store/useSettingsStore.ts`, `src/components/chat/MarkdownRenderer.tsx`, `src/components/chat/MessageBubble.tsx`, `src/App.tsx`.
- **Verification Performed**: Browser subagent moved the slider from 15px to 18px and verified dynamic typography resizing.

### [BUG-014] Sidebar width cramped on high-res wide displays
- **Date Logged**: 2026-09-17
- **Date Resolved**: 2026-09-17
- **Severity**: Medium
- **Component**: Layout / Sidebar (`global.css`, `Sidebar.tsx`)
- **What Was the Bug? (Root Cause)**:
  On the user's 2071px wide display, the 300px sidebar width was too narrow and felt cramped relative to the user's annotated red bracket.
- **How Was It Resolved?**:
  Expanded `--sidebar-width` to `360px` in `src/styles/global.css`, updating all flex bases, min-widths, and left-offsets across the desktop layout.
- **Files Modified**: `src/styles/global.css`, `src/components/layout/Sidebar.tsx`.
- **Verification Performed**: Browser subagent verified computed sidebar width of exactly 360px across the viewport.

### [BUG-015] Top sidebar Search icon was inert
- **Date Logged**: 2026-09-17
- **Date Resolved**: 2026-09-17
- **Severity**: Medium
- **Component**: Navigation / Search (`SearchModal.tsx`, `Sidebar.tsx`, `App.tsx`, `useSettingsStore.ts`)
- **What Was the Bug? (Root Cause)**:
  The `<Search>` icon button in `Sidebar.tsx` had no `onClick` handler and no search modal existed in the application.
- **How Was It Resolved?**:
  1. Created `src/components/layout/SearchModal.tsx` with auto-focus search input, real-time fuzzy filtering over `useChatStore.sessions`, keyboard navigation (arrows, Enter, Escape), and session preview chips.
  2. Registered global `Ctrl+K` keyboard shortcut and hooked the sidebar Search button `onClick` to `setSearchModalOpen(true)`.
  3. Rendered `<SearchModal />` in global overlays in `App.tsx`.
- **Files Modified**: `src/components/layout/SearchModal.tsx`, `src/components/layout/Sidebar.tsx`, `src/store/useSettingsStore.ts`, `src/App.tsx`.
- **Verification Performed**: Browser subagent opened the modal with `Ctrl+K`, verified input focus, typed search query, and dismissed with Escape.

### [BUG-016] Desktop sidebar reflowed/shifted main window and was not resizable
- **Date Logged**: 2026-09-17
- **Date Resolved**: 2026-09-17
- **Severity**: High
- **Component**: Layout / Sidebar Interaction (`components.css`, `Sidebar.tsx`, `InputBar.tsx`, `useSettingsStore.ts`)
- **What Was the Bug? (Root Cause)**:
  1. Desktop sidebar had `margin-left: var(--sidebar-width)` on `.app-main-viewport`, causing the main window and input bar to shift horizontally whenever the sidebar was toggled.
  2. Desktop sidebar had a fixed non-resizable width without interactive drag handles.
- **How Was It Resolved?**:
  1. Converted desktop sidebar into a pure fixed overlay (`position: fixed; z-index: 40;`) with show/hide animated purely via `transform: translateX(...)`.
  2. Decoupled `.app-main-viewport` and `InputBar` to always be centered and stationary (`margin-left: 0 !important; left: 0; right: 0;`), completely immune to sidebar state or width changes.
  3. Added interactive `.sidebar-resize-handle` on the right edge with continuous width tracking constrained between `240px` and `min(33.33vw, 520px)`.
  4. Added double-click listener on the resize handle to reset sidebar width to default `280px`.
  5. Persisted user width preference in `localStorage` (`matrix_sidebarWidth`).
- **Files Modified**:
  - `src/styles/components.css`
  - `src/styles/global.css`
  - `src/components/layout/Sidebar.tsx`
  - `src/components/chat/InputBar.tsx`
  - `src/store/useSettingsStore.ts`
- **Verification Performed**: Automated browser subagent verified:
  - Sidebar overlays stationary main content at default 280px without viewport reflow.
  - Collapse slides sidebar to `translateX(-100%)` while main content remains still.
  - Dragging the handle expands the sidebar smoothly to ~400px with inner reflow and stationary chat.
  - Double-clicking the handle resets back to 280px.

### [BUG-001] eventsource-parser v3 createParser signature mismatch
- **Date Logged**: 2026-09-17
- **Date Resolved**: 2026-09-17
- **Severity**: Medium
- **Component**: Matrix Server / `lmstudio.ts`
- **What Was the Bug? (Root Cause)**:
  `eventsource-parser` package was installed at `v3.0.0`. In v3, the constructor signature changed from accepting a direct callback function `createParser((event) => void)` to expecting an options object `createParser({ onEvent: (event) => void })`. This caused TypeScript compilation error `TS2559: Type '(event: any) => void' has no properties in common with type 'ParserConfig'`.
- **How Was It Resolved?**:
  Refactored `createParser` in `server/src/ai/lmstudio.ts` to pass `{ onEvent: (event: any) => { ... } }`, correctly handling both token chunks and the `[DONE]` termination sentinel.
- **Files Modified**:
  - `server/src/ai/lmstudio.ts`
- **Verification Performed**:
  Executed `npm run build:server` (`tsc`) which compiled with exit code 0.

### [BUG-017] Missing Persona save trigger & Free tier branding misnomer
- **Date Logged**: 2026-09-17
- **Date Resolved**: 2026-09-17
- **Severity**: Medium
- **Component**: Settings / AISettingsPanel & Layout / UserProfileBar
- **What Was the Bug? (Root Cause)**:
  1. The AI Configuration tab had a textarea for Global Persona / System Instructions, but lacked an explicit save button, leaving users uncertain if input was committed.
  2. The Profile page and bottom UserProfileBar displayed `@handle · Free` rather than the requested `Ultra Premium Tier 👑`.
- **How Was It Resolved?**:
  1. Added a prominent **"Save Persona & Settings"** button with amber tactile feedback and a slide-in confirmation toast (`Persona & AI configuration saved!`).
  2. Upgraded account tier badges in `ProfilePage.tsx` and `UserProfileBar.tsx` to `Ultra Premium Tier 👑`.
- **Files Modified**:
  - `src/components/settings/AISettingsPanel.tsx`
  - `src/components/profile/ProfilePage.tsx`
  - `src/components/layout/UserProfileBar.tsx`
- **Verification Performed**:
  Tested Persona save in automated browser; verified toast rendered and localStorage key `matrix_systemPrompt` was updated. Verified `Ultra Premium Tier 👑` in DOM.

### [BUG-018] AI response formatting squished without headers & missing Back/Forward response version switcher
- **Date Logged**: 2026-09-17
- **Date Resolved**: 2026-09-17
- **Severity**: High
- **Component**: Chat / MarkdownRenderer, MessageBubble, useChatStore, & Backend contextBuilder
- **What Was the Bug? (Root Cause)**:
  1. AI model responses lacked clear Markdown headers and paragraph spacing, with soft single newlines rendering cramped without breathing room.
  2. Clicking "Regenerate" replaced the assistant response without allowing the user to navigate back to previous versions of the generated response.
- **How Was It Resolved?**:
  1. Injected strict Markdown formatting directives (structured `##`/`###` headers, double newlines for paragraph spacing, bullet points, syntax-tagged code blocks) into `server/src/context/contextBuilder.ts`.
  2. Enhanced `.markdown-content` CSS typography with distinctive heading hierarchy (`h1`–`h4`), spacing for `<br>` soft breaks, and relaxed paragraph margins.
  3. Added `ResponseVersionEntry` and `responseVersions` tracking in `useChatStore.ts` to retain previous response iterations across in-place retries.
  4. Added tactile Back and Forward buttons (`<` `1/2` `>`) to the assistant action row in `MessageBubble.tsx`, dynamically enabling/disabling at version boundaries and switching content seamlessly.
- **Files Modified**:
  - `server/src/context/contextBuilder.ts`
  - `server/src/api/chat.ts`
  - `src/api/matrixServer.ts`
  - `src/store/useChatStore.ts`
  - `src/components/chat/MessageBubble.tsx`
  - `src/styles/components.css`
- **Verification Performed**:
  Executed `npx tsc --noEmit` and `npm run build:server` (`tsc`) which compiled cleanly with exit code 0.

### [BUG-019] Missing Copy and Inline Edit triggers on user prompt bubbles
- **Date Logged**: 2026-09-17
- **Date Resolved**: 2026-09-17
- **Severity**: Medium
- **Component**: Chat / MessageBubble (`MessageBubble.tsx`, `useChatStore.ts`)
- **What Was the Bug? (Root Cause)**:
  User prompt bubbles had no hover action bar, making it impossible to copy prompts or perform in-place edits and re-submissions.
- **How Was It Resolved?**:
  1. Added a hover action bar to user bubbles with `<Copy>` (with 2s "Copied" feedback) and `<Pencil>` triggers.
  2. Implemented an inline editing state with an auto-focused `<textarea>` and "Save & Submit" / "Cancel" buttons.
  3. Linked `editUserMessage` in `useChatStore.ts` to update the message, truncate subsequent turns, and re-stream a new response.
- **Files Modified**:
  - `src/components/chat/MessageBubble.tsx`
  - `src/components/chat/MessageList.tsx`
  - `src/store/useChatStore.ts`
  - `server/src/api/chat.ts`
- **Verification Performed**:
  Tested prompt copy to clipboard and inline edit submit via browser; verified prompt updated and subsequent messages re-generated.

### [BUG-020] Regenerate button appended duplicate prompt turns to chat history
- **Date Logged**: 2026-09-17
- **Date Resolved**: 2026-09-17
- **Severity**: High
- **Component**: Server & Chat Store (`chat.ts`, `useChatStore.ts`)
- **What Was the Bug? (Root Cause)**:
  Clicking the regenerate icon sent a standard message payload that persisted a duplicate copy of the user's prompt to Neon DB, causing multiple identical prompt bubbles in the UI history.
- **How Was It Resolved?**:
  1. Passed `regenerate: true` in the streaming payload.
  2. In `server/src/api/chat.ts`, added `if (regenerate) { await deleteLastAssistantMessage(activeConvId); }` instead of calling `addMessage` for the user prompt.
  3. Replaced the last assistant message in-place both in the Neon DB and the Zustand client store.
- **Files Modified**:
  - `server/src/api/chat.ts`
  - `server/src/storage/conversations.ts`
  - `src/store/useChatStore.ts`
- **Verification Performed**:
  Triggered retry on an existing turn and confirmed that the user prompt remained singular while the assistant message refreshed in-place.




<!--
### [BUG-001] Example Resolved Bug Title
- **Date Logged**: YYYY-MM-DD
- **Date Resolved**: YYYY-MM-DD
- **Severity**: High
- **Component**: Backend / Storage / Streaming / UI
- **What Was the Bug? (Root Cause)**:
  Detailed explanation of why the failure occurred, incorrect assumptions, or broken contract.
- **How Was It Resolved?**:
  Detailed explanation of the solution applied, files modified, code snippets, or architectural adjustment.
- **Files Modified**:
  - `server/src/api/chat.ts`
  - `src/components/chat/ThinkingIndicator.tsx`
- **Verification Performed**:
  How was the fix tested and confirmed to not cause regressions?
-->

---

## 📝 Bug Entry Template

When logging a new bug, copy and paste this standard markdown template into the appropriate section above:

```markdown
### [BUG-XXX] Short Descriptive Title
- **Date Logged**: YYYY-MM-DD
- **Date Resolved**: YYYY-MM-DD (fill when resolved)
- **Severity**: Critical | High | Medium | Low
- **Component**: Frontend UI | Matrix Server | Neon DB | LM Studio Integration | Mobile View
- **What Was It? (Symptom & Root Cause)**:
  - Symptom:
  - Root Cause:
- **Steps to Reproduce**:
  1.
  2.
  3.
- **How Did We Resolve It?**:
  - Fix details:
  - Files modified:
- **Verification & Prevention**:
  - Test command / manual verification:
```
