# FlowTist — Approach, Decisions & Trade-offs

This is the companion to [`README.md`](./README.md). The README says *what* was built;
this document explains *how I approached the problem, why I made each choice, and how I
kept trade-offs small.* It doubles as a script outline for the walkthrough video.

---

## 1. How I read the problem

The four parts look independent, but they share one spine: **a node is the atomic unit,
and everything else is a lens on it.**

- Part 1 (abstraction) decides *how a node is defined.*
- Part 3 (text logic) is *one node type reacting to its own content.*
- Part 4 (backend) is *the whole graph of nodes validated as data.*
- Part 2 (styling) is *how all of that looks and feels.*

So I made an early bet: **if I get the node's data model right, Parts 3 and 4 become small,
and Part 2 becomes consistent for free.** Every later decision flows from that bet. That's
the through-line I'd lead the video with.

I also read the brief's subtext. Part 1 says "don't spend too long on what the nodes *do*"
— it's grading the *abstraction*, not the node behaviors. Part 2 says "unified" — it's
grading *consistency*, not visual maximalism. I optimized for what's actually being
measured.

---

## 2. The central decision: data-driven nodes, one renderer

**The choice:** instead of one React component per node type, a node is a plain
`NodeTypeDef` object, and a *single* component (`FlowNode.tsx`) renders all of them. React
Flow only ever sees one node type, `ftNode`; the semantic type lives in the node's `data`.

**Why this over the alternatives:**

| Approach | New node costs | Restyle-all costs | Verdict |
|----------|----------------|-------------------|---------|
| Copy-paste a file per node (the starting point) | a whole file | edit every file | rejected — the exact pain the brief describes |
| A `BaseNode` component others compose/extend | a small wrapper + props | edit the base | good, but still a component + registration per node |
| **Config object + one renderer** (chosen) | **one object in an array** | **edit one component** | chosen |

The composition approach is the "obvious" answer and would pass. I went one step further to
**config-driven** because it collapses "add a node" from *write and register a component*
to *append a data literal* — and it makes the node catalog serializable, searchable, and
introspectable (which is what powers the palette, command-K, and properties panel with zero
extra code). The 24 nodes exist to *prove* that: they were minutes each, not files each.

**The trade-off I accepted, and how I minimized it.** A pure config schema is less flexible
than arbitrary JSX — a node that needs truly bespoke rendering can't just write its own
markup. I minimized this two ways: (1) the schema covers the real degrees of freedom nodes
actually vary on — ports, params, category, icon, and an optional `textParam` escape hatch;
(2) the renderer is one file, so if a genuinely special node ever appears, adding a branch
is trivial and localized. I paid a small ceiling on flexibility to buy a large drop in the
cost of the common case. For a node library, the common case dominates.

---

## 3. Part 3 — why the text logic stayed tiny

Because a node's variable behavior is opt-in via a single `textParam` field, the Text-node
feature is **not a special component** — it's the shared renderer noticing that field and
adding dynamic handles. The Prompt node got the same behavior for free by setting
`textParam: 'template'`. That's the abstraction paying off.

**Decisions and their reasons:**

- **Variable parsing is a pure, isolated function** (`extractVariables` in
  `lib/textVariables.ts`), not inline in the component. Reason: it's the one piece with real
  edge cases (whitespace, invalid identifiers, duplicates), so it's the one piece worth
  unit-reasoning about and testing in isolation. The regex only accepts valid JS
  identifiers and de-dupes in first-seen order.
- **Auto-resize is split**: height via a textarea measuring its own `scrollHeight`, width
  via a pure `widthForText()` with clamps. Reason: height depends on wrapping (needs the
  DOM), width depends only on the text (doesn't). Keeping them separate avoided a layout
  feedback loop, and the clamp (232–440px) is the trade-off that stops a long line from
  making a node grotesque — bounded growth instead of unbounded.
- **`useUpdateNodeInternals` on every handle-set change.** Reason: React Flow caches handle
  geometry, so a new `{{ var }}` handle would leave existing edges pointing at stale
  coordinates. This one call is the difference between "edges detach on edit" and "it just
  works." Worth calling out in the video as the non-obvious bug I designed around.

---

## 4. Part 4 — why the backend and the client mirror each other

**Backend DAG check:** DFS with a recursion-stack set. I chose it over Kahn's algorithm
(topological sort by in-degree) because for a *yes/no* cycle question, DFS is the smaller,
more readable implementation, and it stays correct even when edges reference unknown node
ids (I skip them while building the adjacency list). Kahn's would work too; DFS won on
clarity for the exact question asked.

**Two deliberate "beyond the alert" choices:**

- The brief literally says *create an alert*. I replaced `window.alert` with a themed
  **result dialog** (count tiles + a green/red DAG banner). Trade-off: slightly more code
  than `alert()`. Justification: the alert would have been the one jarring, unstyled
  surface in an app whose whole Part 2 is "unified design" — it would undercut the thing
  being graded. Small cost, removes a visible inconsistency.
- The client **validates the same DAG rule locally** before you ever submit, and the API
  client raises a typed error that distinguishes *"backend is down"* from *"backend said
  no."* Reason: the most common demo failure is forgetting to start uvicorn; a clear
  "is the server running?" message beats a raw network stack trace.

---

## 5. Part 2 — how I kept styling "unified" instead of just "styled"

The risk with open-ended styling is inconsistency: ten components that each look fine but
don't look *related.* I treated the design system as **infrastructure, not decoration.**

- **One source of truth for color.** Every color is an HSL CSS variable defined once per
  theme in `index.css`. Nothing hardcodes a hex. Consequence: dark mode is a second set of
  variable values, not a second set of components — the two themes can't drift.
- **One surface primitive.** The `.glass` / `.glass-strong` frosted-glass classes are used
  everywhere a panel exists — nodes, dialogs, bars, cards. Reusing one surface is what makes
  the app read as a single object.
- **The library is themed too.** React Flow's edges, handles, controls, and minimap are
  restyled to the palette, so the canvas doesn't look imported.

The **sticky "island" glass navbar** and the Framer-Motion work on the landing page are the
showcase: motion that's *tuned* (shared easing curve, staggered reveals, scroll-linked
parallax, count-up stats) rather than sprinkled. Trade-off: motion can feel gratuitous. I
kept every animation short, eased on one curve, and tied to intent (entrance, hover, scroll)
so it signals craft instead of noise.

---

## 6. Architecture decisions worth defending

- **Zustand over Redux/Context.** Four small stores (editor, canvas, auth, settings). Reason:
  the editor store mutates on every drag; Context would re-render the tree, Redux is
  ceremony this size doesn't need. Zustand gives selector-level subscriptions with almost no
  boilerplate. Trade-off: less structure/middleware than Redux — acceptable at this scale,
  and the stores are small enough to reason about whole.
- **localStorage, not a database.** The brief is a frontend assessment; a backend datastore
  would be scope I wasn't asked for. A namespaced (`flowtist:`) crash-safe wrapper
  (`storage.ts`) with try/catch around every read/write gives real persistence and autosave
  without inventing a server. Trade-off: single-device, no sync — correct for the scope.
- **Feature-folder structure** (`features/editor`, `features/dashboard`, …) over
  type-folders (`components/`, `hooks/`). Reason: everything you need to change one feature
  sits together; the abstraction's "core" (`types`, `data`, the renderer) is the only thing
  that's shared, and it's deliberately small.
- **One typed API client, not `fetch` at call sites.** Centralizing the request in
  `api.ts` is what let me attach the "is uvicorn running?" diagnostic in one place.

---

## 7. What I'd do next (honest boundaries)

Naming these shows I know where the edges are:

- **Bundle size** — everything is one chunk (~1.4 MB). React Flow and Framer Motion are
  heavy; I'd `React.lazy` the editor route so the marketing page stays light.
- **Tests** — `extractVariables` and the DAG check are the two pieces with real logic and
  clear contracts; they'd be my first unit tests.
- **Real execution & backend persistence** — "Run" is simulated and storage is local. Both
  are deliberate scope calls for a frontend assessment, not oversights.

---

## 8. Video script — a 4–5 minute spine

1. **Framing (30s).** "Four parts, one spine: get the node's data model right and the rest
   gets small." State the bet up front.
2. **Part 1, the payoff first (60s).** Open the library, drag three different nodes, show
   they render, connect, and theme identically. *Then* reveal `nodeLibrary.ts`: "each of
   these is one object — no component per node." Add a node live by pasting one literal.
3. **Part 3 (45s).** Type `{{ topic }}` into a Text node; a handle appears and the node
   grows. "This isn't a Text component — it's the shared renderer reacting to one `textParam`
   field. The Prompt node gets it for free." Mention the `useUpdateNodeInternals` gotcha.
4. **Part 4 (45s).** Build a small graph, hit Submit, show the DAG dialog. Make a cycle,
   submit again, show "Not a DAG." Note the client mirrors the check and the error tells you
   if the server's down.
5. **Part 2 (45s).** Toggle light/dark to show it's one variable set, not two apps. Point at
   the island navbar and the glass surface reused everywhere. Scroll the landing page for the
   tuned motion.
6. **Close (30s).** The trade-off sentence: "I traded a little node-level flexibility for a
   large drop in the cost of the common case — and that one decision is why Parts 3 and 4
   are small and Part 2 is consistent." Then name the next steps (lazy-load, tests) to show
   you know the boundaries.

**One line to land the whole thing:** *"I didn't build 24 nodes. I built one node and
described it 24 ways."*
