# FlowTist — VectorShift Frontend Technical Assessment

A visual studio for building AI pipelines. Drag nodes onto an infinite canvas, wire
their handles, type `{{ variables }}` that auto-wire themselves, and submit the graph to
a FastAPI backend that validates it is a directed acyclic graph.

Built with **React 18 + TypeScript + Vite**, **React Flow** for the canvas, **Zustand**
for state, **Tailwind + Framer Motion** for the design system, and a **Python / FastAPI**
backend.

> This README documents **what was built and how each of the four assessment criteria is
> satisfied**. For the *reasoning* behind the design — why each choice was made and how
> trade-offs were weighed — see [`INTERVIEW.md`](./INTERVIEW.md).

---

## Quick start

**Backend** (from `/backend`):

```bash
pip install fastapi uvicorn
uvicorn main:app --reload          # serves http://localhost:8000
```

**Frontend** (from `/frontend`):

```bash
npm install
npm start                          # Vite dev server, opens http://localhost:3000
```

The frontend talks to `http://localhost:8000` by default. Override with a `VITE_API_URL`
env var if the backend runs elsewhere.

Try it end-to-end: open a canvas → drag in a couple of nodes → connect them → click
**Submit** → a dialog reports node/edge counts and DAG validity.

---

## The four assessment criteria — and how each is met

### Part 1 — Node Abstraction ✅

**Requirement:** replace copy-paste node files with an abstraction that makes new nodes
cheap to create and style, then add five new nodes.

**How it's done:** nodes are **pure data rendered by one shared component**. There is *no*
per-node React file.

- A node is a `NodeTypeDef` object (`src/types/index.ts`): `type`, `label`,
  `description`, `category`, `icon`, `inputs[]`, `outputs[]`, `params[]`, and an optional
  `textParam` that opts a node into the Part-3 variable behavior.
- All node definitions live in one declarative catalog: **`src/data/nodeLibrary.ts`**
  (`NODE_LIBRARY`). A `NODE_MAP` lookup and a `makeNodeData()` factory are derived from it.
- Every node in the graph is rendered by a **single component**,
  `src/features/editor/nodes/FlowNode.tsx`, registered with React Flow as one node type
  (`ftNode`). It reads its definition from `NODE_MAP[data.type]` and renders the header,
  category color strip, handles, params, status, and hover actions generically.
- Icons are referenced as **strings** and resolved at runtime by
  `src/components/common/Icon.tsx`, so a node definition never imports a component.
- Category theming (color strip, tint, glow) is centralized in `src/data/categories.ts`.

**Adding a node = appending one object** to `NODE_LIBRARY`. It then appears automatically
in the library palette, the command palette, drag-and-drop, and the properties panel, and
renders with correct ports, params, and color — no new component, no wiring.

**Nodes shipped: 24** (the ask was five), across four categories:

| Category | Nodes |
|----------|-------|
| **Input** (5) | File, Text, CSV, API, Database |
| **AI** (5) | LLM, Embeddings, Prompt, Agent, AI API Call |
| **Logic** (6) | Filter, Conditional, Merge, Delay, Math, Loop |
| **Output** (5) | JSON, CSV Out, Dashboard, Database Out, Email |

### Part 2 — Styling ✅

**Requirement:** style the components into an appealing, unified design.

**How it's done:** a cohesive **"cream + ink" retro design system** with a full light/dark
theme, driven entirely by CSS variables so both themes stay in sync.

- **`src/index.css`** defines the palette (warm cream paper + inked indigo in light; deep
  indigo night in dark) as HSL tokens, plus a **matte frosted-glass system**
  (`.glass` / `.glass-strong`) used across panels, cards, bars, dialogs, and nodes.
- **`tailwind.config.js`** maps every color to those variables and adds brand tokens,
  the display font (Fraunces), and animation keyframes.
- The theme toggle (`src/store/useSettingsStore.ts`) flips a `.dark` class on `<html>`;
  initial theme respects `prefers-color-scheme`.
- **React Flow itself is themed** (edges, handles, controls, minimap, selection) to match
  the glass aesthetic, so the canvas doesn't look like a bolted-on library.
- The marketing landing page (`src/features/marketing/LandingPage.tsx`) showcases the
  system with a **sticky floating "island" glass navbar**, Framer-Motion entrance and
  scroll animations, animated stat counters, and hover-reactive cards.

### Part 3 — Text Node Logic ✅

**Requirement:** the Text node should grow with its content, and `{{ variable }}` tokens
should each create a matching input handle.

**How it's done:**

- **Variable detection** lives in `src/lib/textVariables.ts`. `extractVariables()` uses a
  regex that matches `{{ name }}` only when `name` is a valid JS identifier, tolerates
  inner whitespace, ignores invalid tokens (e.g. `{{ 1abc }}`), and returns **unique names
  in first-seen order**.
- In `FlowNode.tsx`, any node with a `textParam` (the Text node's `value` and the Prompt
  node's `template`) computes its variables from the current text and renders one dynamic
  left-side `Handle` per variable, alongside the static inputs. `useUpdateNodeInternals`
  is called whenever the handle set changes so existing edges stay attached.
- **Auto-resize:** an inner `AutoTextArea` grows its height to `scrollHeight` on every
  keystroke, and `widthForText()` grows the node's width to fit the longest line (clamped
  232–440px). Non-text nodes stay a fixed width.

### Part 4 — Backend Integration ✅

**Requirement:** submit the pipeline to `/pipelines/parse`, compute `num_nodes`,
`num_edges`, and `is_dag`, and show the result to the user.

**How it's done:**

- **Backend** (`backend/main.py`): `POST /pipelines/parse` accepts the nodes and edges,
  returns `{ num_nodes, num_edges, is_dag }`. DAG detection is a DFS with a recursion-stack
  set (a back edge to a node on the current path ⇒ cycle ⇒ not a DAG); it's robust to edges
  that reference unknown nodes. CORS is open for local dev.
- **Frontend client** (`src/lib/api.ts`): `parsePipeline()` POSTs a minimal payload and
  raises a typed `PipelineParseError` that distinguishes "backend unreachable (is uvicorn
  running?)" from a non-2xx response.
- **Submit UX** (`src/features/editor/EditorTopBar.tsx`): the Submit button guards against
  an empty canvas, shows a submitting state, calls the API, and on success opens a result
  dialog. Errors surface as toasts.
- **Result display** (`src/features/editor/SubmitResultDialog.tsx`): instead of a bare
  `window.alert`, a themed dialog shows node/edge count tiles and a green "Valid DAG" or
  red "Not a DAG" banner with a short explanation.

---

## Beyond the brief

The assessment asked for four parts; the app is built out as a real product to show the
abstraction and design system under load:

- **Command palette** (⌘/Ctrl+K) with fuzzy node search
- **Keyboard shortcuts** — undo/redo, copy/paste/duplicate, select-all, delete, fit-view
- **Right-click context menu** for nodes and the canvas pane
- **Properties panel** for editing any node's params, name, color tag, and status
- **Undo/redo** history (60-snapshot cap) and copy/paste with edge remapping
- **Client-side validation** mirroring the backend's DAG check (empty / unconnected / cycle)
- **Simulated "Run"** that animates node execution status
- **localStorage persistence** with autosave across multiple canvases
- **Auth flow** (login / signup / forgot-password / demo mode) with route guards
- **Dashboard** managing multiple canvases (create, rename, duplicate, favorite, search, sort)
- **Minimap, snap-to-grid, toasts, ambient particles**, and a responsive mobile layout

---

## Project structure

```
backend/
  main.py                       # FastAPI: /pipelines/parse + DAG check
frontend/src/
  types/index.ts                # NodeTypeDef, ParamDef, PortDef, FlowNodeData …
  data/
    nodeLibrary.ts              # the 24-node declarative catalog (Part 1)
    categories.ts               # category colors/icons
  features/editor/
    nodes/FlowNode.tsx          # the ONE shared node renderer (Parts 1 & 3)
    EditorCanvas.tsx            # React Flow canvas, registers `ftNode`
    EditorTopBar.tsx            # Submit → backend (Part 4)
    SubmitResultDialog.tsx      # result UI (Part 4)
    CommandPalette / PropertiesPanel / NodeLibrary / …
  lib/
    textVariables.ts            # {{ variable }} extraction (Part 3)
    api.ts                      # parsePipeline() client (Part 4)
    storage.ts                  # namespaced localStorage wrapper
  store/                        # Zustand: editor, canvas, auth, settings
  features/marketing/LandingPage.tsx   # landing page (Part 2 showcase)
  index.css                     # design system + glass + React Flow theming (Part 2)
```

## Tech stack

React 18 · TypeScript · Vite 6 · React Flow 11 · Zustand 5 · Tailwind CSS 3 ·
Framer Motion 11 · Radix UI · lucide-react · FastAPI · Pydantic
