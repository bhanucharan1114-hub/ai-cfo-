# Implementation Plan: AI-CFO

## Phase 1: Planning & Context
- [x] Initialize React Vite project (`ai-cfo`).
- [x] Install Tailwind CSS (v3 fallback initialized for standard compatibility) & Lucide Icons.
- [x] Create `.agent/CODEBASE_MAP.md` detailing the schema and component tree.
- [x] Create this `implementation_plan.md`.
- [ ] Receive explicit approval from the USER to proceed.

## Phase 2: Strict Implementation

### Step 1: UI Foundation & Routing
- Configure Tailwind CSS in `index.css` with a premium, glassmorphic dark mode theme.
- Build the core layout: `Header`, `Sidebar`, and `MainContent`.
- Implement basic state-based view switching for: Dashboard, Ingest, and Chat views.

### Step 2: Static UI Components (Hardcoded Data)
- **Ingestion View:** Build the drag-and-drop zone and camera integration UI. Add placeholder state for uploading and extracting data.
- **Chat View:** Build the WhatsApp-style chat interface with placeholder messages.
- **Dashboard View ("One-Click CFO"):** Build KPI cards (Revenue, Expenses, Profit) and the 3-point strategic advice component using mock data.

### Step 3: Database & Backend Integration
- Set up Supabase client (`@supabase/supabase-js`) in the project using provided environment variables.
- Write the SQL script to create the `transactions` table in Supabase according to `CODEBASE_MAP.md` (to be executed via Supabase SQL editor by the user or through an RPC if possible).
- Create API/service functions in React to fetch and insert transactions.

### Step 4: AI Integrations
- **Omnichannel Ingestion:** Implement the Gemini 1.5 Pro API call. When an image/PDF is dropped or captured, send it to Gemini to extract JSON (Vendor, Date, Amount, Category, GST, Expense Type) and insert into Supabase.
- **Chat-to-Database:** Implement the chat input to call LLaMA 3.3 / Gemini Flash, converting natural language to SQL queries against the `transactions` table. Execute the SQL via Supabase RPC, and render the results in chat.
- **The "One-Click CFO":** Fetch aggregate data from Supabase, pass it to an LLM to generate the 3-point strategic advice, and display it.

## Phase 3: Mandatory Sync & Polish
- Verify there are no console errors by running the dev server.
- Ensure premium dynamic UI with micro-animations and smooth gradients.
- Update `CODEBASE_MAP.md` if any structural changes occurred.
