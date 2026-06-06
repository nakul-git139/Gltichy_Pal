# 📖 ProjectForge AI — Complete Project Guide

> A full explanation of every file, where data is stored, how login works, and all AI features used.

---

## 📁 FOLDER STRUCTURE OVERVIEW

```
/Users/nakulmirai/Glichy/
├── backend/                  ← Node.js + Express server
│   ├── data/
│   │   └── db.json           ← ⭐ LOCAL DATABASE (when MongoDB is offline)
│   ├── src/
│   │   ├── config/
│   │   │   └── db.js
│   │   ├── controllers/
│   │   │   ├── authController.js
│   │   │   ├── generatorController.js
│   │   │   └── projectController.js
│   │   ├── models/
│   │   │   ├── User.js
│   │   │   ├── Project.js
│   │   │   └── Seeds.js
│   │   ├── routes/
│   │   │   ├── auth.js
│   │   │   ├── generator.js
│   │   │   └── projects.js
│   │   ├── services/
│   │   │   ├── aiService.js
│   │   │   ├── reasoningEngine.js
│   │   │   └── uniquenessAnalyzer.js
│   │   └── server.js
│   ├── .env.example          ← template for API keys
│   └── package.json
├── frontend/                 ← React + Vite + Three.js
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   ├── Visualizer3D.jsx
│   │   │   ├── SchemaViewer.jsx
│   │   │   ├── ApiDocCard.jsx
│   │   │   └── TaskKanban.jsx
│   │   ├── pages/
│   │   │   ├── LandingPage.jsx
│   │   │   ├── DomainSelectionPage.jsx
│   │   │   ├── ProjectGeneratorPage.jsx
│   │   │   ├── BlueprintPage.jsx
│   │   │   ├── SavedProjectsPage.jsx
│   │   │   └── Dashboard.jsx
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── index.html
│   └── package.json
└── package.json              ← root (runs both servers)
```

---

## 🗂️ WHAT EACH FILE DOES

### ─── BACKEND FILES ───────────────────────────────────

---

#### `backend/src/server.js`
**The main entry point of the backend.**
- Starts the Express HTTP server on **port 5001**
- Loads environment variables from `.env`
- Sets up CORS (allows frontend on port 5173 to talk to it)
- Connects to MongoDB (or falls back to local JSON file)
- Seeds the 50-project dataset for the uniqueness analyzer
- Mounts all API route groups:  
  - `/api/auth` → login/register  
  - `/api/generate` → ideas & blueprints  
  - `/api/projects` → save/load/delete plans  

---

#### `backend/src/config/db.js`
**Database connection + fallback system.**
- Tries to connect to MongoDB using `MONGODB_URI` from `.env`
- If no URI or connection fails → switches to **local JSON file** (`backend/data/db.json`)
- Exports `dbHelper` — a universal CRUD interface that works identically whether MongoDB or JSON file is active
- Methods: `find`, `findById`, `create`, `findByIdAndUpdate`, `findByIdAndDelete`, `seedProjects`, `getSeeds`

---

#### `backend/src/models/User.js`
**Mongoose schema for user accounts.**
- Fields: `username` (unique), `password` (hashed), `createdAt`
- Used by `authController.js` for register/login

---

#### `backend/src/models/Project.js`
**Mongoose schema for saved project blueprints.**
- Stores everything generated: title, domains, tech stack, team size, duration, feasibility scores, uniqueness data, blueprint content, MongoDB schema design, API routes, team tasks, and pitch deck
- This is the largest model — one Project document = one complete AI-generated blueprint

---

#### `backend/src/models/Seeds.js`
**Static dataset of 50 pre-built CS projects.**
- Used ONLY for the uniqueness analyzer
- Each entry has: title, domains, tech stack, complexity score
- Examples: "Real-time Network Intrusion Detection", "Decentralized Voting with Zero-Knowledge", "VR Surgeon Training Simulator", etc.
- Loaded once at server start and seeded into the database

---

#### `backend/src/controllers/authController.js`
**Handles user registration and login.**
- `register`: creates a new user with SHA-256 hashed password
- `login`: verifies username + hashed password match
- No JWT tokens used — just returns `{ id, username }` to the frontend which stores it in `localStorage`

---

#### `backend/src/controllers/generatorController.js`
**Handles project idea and blueprint generation requests.**
- `generateIdeas`: receives selected domains → calls `aiService.generateProjectIdeas()` → returns 3 ideas + compatibility score
- `generateBlueprint`: receives title, domains, tech stack, team constraints → calls `aiService.generateProjectBlueprint()` → returns full structured blueprint object

---

#### `backend/src/controllers/projectController.js`
**Handles saving, retrieving, deleting, and analyzing projects.**
- `saveProject`: saves generated blueprint to database
- `getProjects`: returns all saved projects (filtered by userId)
- `getProjectById`: returns one project's full detail
- `deleteProject`: removes a project from the database
- `getStats`: aggregates analytics — counts domains, averages feasibility scores, groups by difficulty — used for the Dashboard page charts

---

#### `backend/src/services/aiService.js`
**The main AI orchestration layer.**
Two modes of operation:
1. **Live AI Mode** (if `GEMINI_API_KEY` is in `.env`): sends structured JSON prompts to Google Gemini 1.5 Flash model
2. **Heuristic Fallback Mode** (no API key): generates rich realistic data using domain-specific templates + dynamic text builders
- Contains `DOMAIN_PROJECT_CATALOG` — 2 detailed pre-built project templates
- Contains `generateDynamicMockProject()` — builds custom project content for any domain combination
- Exports: `generateProjectIdeas()` and `generateProjectBlueprint()`

---

#### `backend/src/services/reasoningEngine.js`
**Pure math/logic AI reasoning — no external API needed.**
Four engines inside:
1. **Domain Compatibility Matrix** (`getDomainCompatibility`): looks up synergy scores between CS domain pairs (e.g. AR/VR + Computer Graphics = 95%, Blockchain + Web Dev = 80%)
2. **Complexity Prediction Engine** (`predictComplexity`): formula-based score using domain count, hard tech stack detection, team hours vs required effort
3. **Risk Assessment Engine** (`assessRisks`): detects specific risk patterns (beginner + high complexity, solo dev + blockchain, short time + advanced stack) and generates mitigation strategies
4. **Feature Prioritization Engine** (`prioritizeFeatures`): sorts features into Must / Should / Nice-to-Have / Cut First using MoSCoW methodology based on completion probability

---

#### `backend/src/services/uniquenessAnalyzer.js`
**Measures how unique a generated project is vs existing CS projects.**
- Compares against the 50 seeded projects using:
  - **Domain Jaccard Similarity** (40% weight): how much domain overlap
  - **Title keyword overlap** (40% weight): shared meaningful words
  - **Tech stack overlap** (20% weight): shared technologies
- Returns: uniqueness score (0–100%), analysis text, top 3 similar projects

---

#### `backend/src/routes/auth.js`
Maps HTTP routes to controller functions:
- `POST /api/auth/register` → `authController.register`
- `POST /api/auth/login` → `authController.login`

---

#### `backend/src/routes/generator.js`
- `POST /api/generate/ideas` → `generatorController.generateIdeas`
- `POST /api/generate/blueprint` → `generatorController.generateBlueprint`

---

#### `backend/src/routes/projects.js`
- `POST /api/projects/save` → save blueprint
- `GET  /api/projects` → list all blueprints
- `GET  /api/projects/stats` → dashboard analytics
- `GET  /api/projects/:id` → get one blueprint
- `DELETE /api/projects/:id` → delete blueprint

---

### ─── FRONTEND FILES ──────────────────────────────────

---

#### `frontend/src/main.jsx`
**App entry point.** Mounts the React app into the `<div id="root">` in `index.html`.

---

#### `frontend/src/App.jsx`
**Client-side router.** Wraps all pages in `<BrowserRouter>` and maps URL paths to page components:
- `/` → LandingPage
- `/select-domains` → DomainSelectionPage
- `/projects` → ProjectGeneratorPage
- `/blueprint/:id` → BlueprintPage
- `/saved-projects` → SavedProjectsPage
- `/dashboard` → Dashboard

---

#### `frontend/src/index.css`
**The entire visual design system.** Defines:
- CSS variables: colors (`--accent-cyan`, `--bg-primary`, etc.), fonts, shadows
- Glassmorphism classes: `.glass-panel`, `.glass-card`
- Button styles: `.neon-btn`, `.neon-btn-secondary`
- Input styles: `.cyber-input`, `.cyber-select`
- Badge styles: `.badge-cyan`, `.badge-purple`, `.badge-green`, etc.
- Animations: `@keyframes pulseGlow`, blur orbs, pulsing grid background
- Custom scrollbar styling

---

#### `frontend/src/components/Navbar.jsx`
**Top navigation bar + login modal.**
- Shows links: Forge Builder, Dashboard, Saved Plans
- Sign In button opens a modal overlay for login/register
- On successful auth: stores `{ id, username }` in `localStorage` as `pf_user`
- On logout: removes `pf_user` from localStorage

---

#### `frontend/src/components/Visualizer3D.jsx`
**Interactive 3D architecture graph using Three.js.**
- Creates a WebGL scene with 4 node spheres (Frontend, Backend, Database, AI Service)
- Each node has: solid core sphere + outer wireframe wireframe halo
- Animates floating motion and particle data packets traveling along connection lines
- OrbitControls allow drag-to-rotate and scroll-to-zoom
- Raycasting detects mouse hover (shows tooltip) and click (camera flies to node)
- Node Inspector panel updates with details when a node is clicked

---

#### `frontend/src/components/SchemaViewer.jsx`
**MongoDB collection schema visualizer.**
- Renders each collection as a glassmorphic card
- Shows field names, types, required markers (`*`)
- Shows relationships with arrow indicators (e.g. `userId → Users`)

---

#### `frontend/src/components/ApiDocCard.jsx`
**REST API documentation card renderer.**
- Color-codes HTTP methods: GET=green, POST=orange, PUT=blue, DELETE=pink
- Shows request JSON payload and response JSON payload in monospace blocks
- Copy-to-clipboard button on every payload

---

#### `frontend/src/components/TaskKanban.jsx`
**Interactive team task allocation Kanban board.**
- 4 columns: To Do, In Progress, Review, Done
- Task cards show: title, assignee, estimated hours, priority color, dependency warning icon
- **Clicking a card** advances it to the next column (local state only, not persisted back to server)

---

#### `frontend/src/pages/LandingPage.jsx`
Hero page with headline, feature cards, and navigation CTAs.

---

#### `frontend/src/pages/DomainSelectionPage.jsx`
**Domain picker with live compatibility matrix.**
- Renders 12 domain cards as a grid
- Tracks selected domains in local state
- Calculates compatibility score client-side in real-time
- On "Fuse Domains": calls `POST /api/generate/ideas`, passes result to next page via `navigate(state)`

---

#### `frontend/src/pages/ProjectGeneratorPage.jsx`
**Idea browser + constraint input form.**
- Receives domains + ideas from navigation state
- Lets user select an idea and configure: team size, duration, skill level, tech stack
- On "Generate AI Blueprint": calls `POST /api/generate/blueprint`, then `POST /api/projects/save`, then redirects to `/blueprint/:id`

---

#### `frontend/src/pages/BlueprintPage.jsx`
**The main 6-tab blueprint control room.**
Fetches project from `GET /api/projects/:id` and renders:
- Left sidebar: feasibility gauge, uniqueness score, risk log, scope cut recommendations
- Tabs: Blueprint, 3D Nodes, Schema, REST APIs, Kanban Tasks, Pitch Mentor

---

#### `frontend/src/pages/SavedProjectsPage.jsx`
Lists all saved blueprints from `GET /api/projects?userId=...`. Supports view and delete actions.

---

#### `frontend/src/pages/Dashboard.jsx`
Analytics dashboard — fetches stats from `GET /api/projects/stats` and renders bar charts, score widgets, difficulty breakdowns.

---

## 💾 WHERE IS DATA STORED?

### When MongoDB is NOT configured (default)
All data is stored in a **single local JSON file**:

```
📄 /Users/nakulmirai/Glichy/backend/data/db.json
```

This file is auto-created on first server start. It has three sections:

```json
{
  "users": [
    {
      "_id": "abc123",
      "username": "nakulmirai",
      "password": "sha256-hashed-string",
      "createdAt": "2026-06-06T07:00:00.000Z"
    }
  ],
  "projects": [
    {
      "_id": "xyz789",
      "userId": "abc123",
      "title": "Cyber Attack Propagation Simulator",
      "domains": ["Cybersecurity", "Computer Graphics"],
      "feasibility": { ... },
      "blueprint": { ... },
      ...
    }
  ],
  "seeds": [ ...50 pre-loaded CS projects for uniqueness checking... ]
}
```

### When MongoDB IS configured
Set `MONGODB_URI=mongodb://localhost:27017/projectforge` in `backend/.env`.  
Data is stored in a MongoDB database named `projectforge` with collections: `users`, `projects`, `seeds`.

---

## 🔐 HOW LOGIN DETAILS ARE STORED

### On the Server (`db.json` → `users` array):
| Field | How stored |
|---|---|
| `username` | Plain text string |
| `password` | **SHA-256 hash** — the actual password is NEVER stored |
| `_id` | Auto-generated unique ID |
| `createdAt` | Timestamp |

**Example of what's saved:**
```json
{
  "_id": "6660abc123",
  "username": "nakulmirai",
  "password": "5e884898da28047151d0e56f8dc629277318c8d9a02706fc834e3e45c9d98d3c",
  "createdAt": "2026-06-06T07:00:00.000Z"
}
```
The password `"password"` becomes that long hash — it cannot be reversed.

### On the Browser (`localStorage`):
After login, the frontend saves only the **non-sensitive** user info:
```js
// stored at key "pf_user" in browser localStorage
{ "id": "6660abc123", "username": "nakulmirai" }
```
**No password is stored in the browser.** This persists across page refreshes until you click Logout.

---

## 📂 WHERE ARE SAVED PLANS STORED?

Saved project blueprints go into the **`projects` array** of `backend/data/db.json`.

Each saved plan includes the complete blueprint — problem statement, features, folder structure, roadmap, MongoDB schema, API routes, team tasks, pitch deck, feasibility scores, risk analysis, and uniqueness metrics. One saved plan = one large JSON object (~5–15 KB depending on content).

**Location:** `backend/data/db.json` → `"projects": [...]`  
**Linked to user by:** `"userId"` field (matches the user's `_id`)

---

## 🤖 AI FEATURES IN THIS PROJECT

### 1. Domain Fusion Engine
**File:** `reasoningEngine.js` + `aiService.js`  
- Calculates compatibility scores between CS domain pairs using a hardcoded synergy matrix
- Generates project ideas that genuinely combine chosen domains
- With Gemini API: sends custom prompt asking for 3 unique ideas for the domain combination
- Without API: matches from catalog templates or dynamically builds ideas

---

### 2. Complexity Prediction Engine
**File:** `reasoningEngine.js` → `predictComplexity()`  
- Formula: base complexity from domain count + tech stack difficulty weights + hard-tech bonuses
- Applies skill-level factor (Beginner = 1.4× harder, Advanced = 0.7×)
- Calculates team capacity (team hours × 80% efficiency) vs required effort
- Outputs: complexity score (0–100), difficulty label, completion probability %, risk level

---

### 3. Risk Assessment Engine
**File:** `reasoningEngine.js` → `assessRisks()`  
- Detects specific risky combinations and generates tailored advice:
  - Beginner + high complexity → skill risk
  - Short hackathon + advanced domains → time risk
  - Blockchain + Web Dev → integration risk (Web3 latency)
  - AI + IoT → deployment risk (ML model on microcontrollers)
  - Solo dev + complex project → resource risk
- Each risk has: category, description, mitigation strategy, severity level

---

### 4. Feature Prioritization AI (MoSCoW)
**File:** `reasoningEngine.js` → `prioritizeFeatures()`  
- Automatically categorizes generated features into 4 priority tiers:
  - **Must Have** — core functionality
  - **Should Have** — important but deferrable
  - **Nice to Have** — bonus features
  - **Cut First** — features to drop when feasibility is low
- Threshold logic: if completion probability < 50%, more features get cut; < 35% triggers Should-Have cuts

---

### 5. Project Uniqueness Analyzer
**File:** `uniquenessAnalyzer.js`  
- Compares the generated project against 50 real-world CS projects in the seed database
- Uses **Jaccard Similarity** (set intersection ÷ set union) on domain arrays and title keywords
- Weighted scoring: domains 40% + title 40% + tech stack 20%
- Returns: uniqueness % (100% = never seen before), analysis text, top 3 similar known projects

---

### 6. Domain Similarity Matrix
**File:** `reasoningEngine.js` → `getDomainCompatibility()`  
- Pre-built matrix of 40+ domain pair compatibility scores based on academic and industry research
- Examples: Cybersecurity + Computer Networks = 92%, AR/VR + Computer Graphics = 95%, Blockchain + IoT = 72%
- Averages across all selected domain pairs to generate an overall fusion compatibility score

---

### 7. Blueprint Generator (Gemini AI)
**File:** `aiService.js` → `generateProjectBlueprint()`  
- When `GEMINI_API_KEY` is set: sends a structured prompt to **Gemini 1.5 Flash** with `responseMimeType: "application/json"` to get guaranteed JSON output
- The prompt requests: problem statement, solution, core features, folder structure, roadmap, MongoDB schema, REST API list, team task assignments, and full pitch deck
- Without key: heuristic fallback using domain-matched catalog templates + dynamic content builders

---

### 8. Hackathon Pitch Mentor
**File:** `aiService.js` (pitch section of blueprint)  
- Generates a complete pitch deck structure:
  - 30-second elevator speech
  - Slide summaries (Problem, Solution, Architecture, Impact, Future Scope)
  - Step-by-step demo narration script
  - Pre-prepared answers to likely judge questions

---

### 9. Team Task Allocation AI
**File:** `aiService.js` (tasks section)  
- Distributes tasks across team members based on their count (Alice=Frontend, Bob=Backend, Charlie=DB, David=AI/Specialized)
- Estimates hours per task based on technical complexity
- Assigns priorities (High/Medium/Low) and maps dependencies between tasks

---

## 🔑 HOW TO ADD YOUR GEMINI API KEY

1. Get a free key at: https://aistudio.google.com/app/apikey
2. Create the `.env` file:

```bash
# Run this in your terminal
echo "GEMINI_API_KEY=paste_your_key_here" > /Users/nakulmirai/Glichy/backend/.env
```

3. Restart the backend server:

```bash
pkill -f "node backend/src/server.js"
node /Users/nakulmirai/Glichy/backend/src/server.js &
```

The health endpoint will now show `"mode": "Live AI"`:
```bash
curl http://localhost:5001/api/health
```
