# Akinator Character Guessing Engine (College Mini-Project)

> A full-stack Akinator-style character guessing system designed as a college mini-project demonstrating core concepts in **DSA (Data Structures & Algorithms)**, **DBMS (Database Management Systems)**, and **DSBD (Data Science & Big Data / Analytics)**.

Built with **Node.js**, **Express**, **React (Vite)**, **Tailwind CSS**, and **MySQL**.

---

## 📑 Table of Contents
1. [System Architecture & Tech Stack](#system-architecture--tech-stack)
2. [Academic Concepts Breakdown](#academic-concepts-breakdown)
   - [DSA Focus: Entropy, Information Gain & Bayesian Inference](#1-dsa-focus)
   - [DBMS Focus: 3NF Schema, Relational Integrity & Transactions](#2-dbms-focus)
   - [DSBD Focus: Analytics, Question Utility & Convergence Logs](#3-dsbd-focus)
3. [Database Schema & ER Model](#database-schema--er-model)
4. [Project Structure](#project-structure)
5. [Setup & Execution Guide](#setup--execution-guide)
   - [Prerequisites](#prerequisites)
   - [Backend Configuration & MySQL Setup](#backend-configuration--mysql-setup)
   - [Frontend Setup](#frontend-setup)
   - [One-Click Embedded SQLite Fallback](#one-click-embedded-sqlite-fallback)
6. [API Endpoints Reference](#api-endpoints-reference)
7. [Evaluation & Viva Questions Guide](#evaluation--viva-questions-guide)

---

## 🏛️ System Architecture & Tech Stack

```
┌───────────────────────────────────────────────────────────┐
│                    REACT FRONTEND (Vite)                  │
│       Matte Dark UI • 5-Ternary Answer Buttons • Tailwind │
│    [Play Game]   [DSBD Analytics]   [Characters]   [Docs] │
└─────────────────────────────▲─────────────────────────────┘
                              │ JSON / REST API (Port 5001)
┌─────────────────────────────▼─────────────────────────────┐
│                 NODE.JS / EXPRESS BACKEND                 │
│                                                           │
│  ┌─────────────────────────┐   ┌────────────────────────┐ │
│  │    DSA INFERENCE CORE   │   │  DSBD LOGGING PIPELINE │ │
│  │ • Shannon Entropy H(S)  │   │ • Step-by-Step Traces  │ │
│  │ • Information Gain IG(q)│   │ • Question Utility     │ │
│  │ • Bayesian Fuzzy Likelih│   │ • Win Rates & KPIs     │ │
│  └─────────────────────────┘   └────────────────────────┘ │
└─────────────────────────────▲─────────────────────────────┘
                              │ Connection Pool / ACID Transactions
┌─────────────────────────────▼─────────────────────────────┐
│                  RELATIONAL DATABASE (3NF)                │
│             MySQL 8.0+ (with SQLite fallback)             │
│   • characters             • character_answers (Composite)│
│   • questions              • game_sessions                │
│   • play_logs (Audit trace)                               │
└───────────────────────────────────────────────────────────┘
```

- **Frontend**: React 18 (Vite) + Tailwind CSS (Strictly flat/matte dark theme, zero jitter transitions, no glow/glassmorphism).
- **Backend**: Node.js v20+ / Express with modular controllers, services, and mathematical engine.
- **Database**: Relational MySQL with `mysql2/promise` connection pooling, DDL migrations, composite primary keys, and B-Tree indexes. (Includes an automated embedded SQLite fallback via `node:sqlite` so evaluators can run the project without MySQL server friction).

---

## 🧠 Academic Concepts Breakdown

### 1. DSA Focus

#### A. Shannon Entropy (Uncertainty Quantification)
In Information Theory, Shannon Entropy measures the average degree of uncertainty in the candidate probability distribution:
$$H(S) = - \sum_{i=1}^{|C|} P(c_i) \cdot \log_2(P(c_i))$$
- At game start with $N = 50$ equally probable characters, initial entropy is:
  $$H(S) = \log_2(50) \approx 5.644 \text{ bits}$$
- As answers narrow the possibilities, $H(S)$ monotonically contracts toward $0$ bits (perfect certainty).

#### B. Greedy Decision Tree Induction via Information Gain
Precomputing a static decision tree over 32 ternary questions requires evaluating up to $3^{32}$ combinatorial paths. The engine dynamically chooses optimal questions at runtime:
$$IG(S, q) = H(S) - H(S \mid q)$$
where the conditional entropy after asking question $q$ is:
$$H(S \mid q) = \sum_{a \in \text{Answers}} P(a \mid q) \cdot H(S_{q=a})$$
The engine calculates $IG(S, q)$ across all unasked questions and greedily picks:
$$q^* = \arg\max_q IG(S, q)$$
This mirrors the **ID3 / C4.5 Decision Tree** algorithm.

#### C. Bayesian Likelihood Update (Error-Tolerant Soft Matching)
Rather than rigid boolean filtering (which eliminates the true character if a user misclicks or answers conservatively), candidate probabilities are updated using Bayes' Theorem:
$$P(c_i \mid a, q) = \frac{L(a \mid c_i, q) \cdot P(c_i)}{\sum_{j} L(a \mid c_j, q) \cdot P(c_j)}$$
- **Fuzzy Likelihood Matrix $L(a \mid c, q)$**:
  - Exact match (`yes`/`yes`, `no`/`no`): $1.00$
  - Soft agreement (`probably`/`yes`, `probably_not`/`no`): $0.85$
  - Uncertain answer (`dont_know` or character attribute unknown): $0.50$ (neutral)
  - Severe contradiction (`yes`/`no`): $0.04$ (heavily penalizes without completely eliminating, enabling error recovery).

#### D. Dynamic Stopping Criteria & Search Complexity
The algorithm stops asking questions and makes a final guess when:
1. Top candidate probability $P(c_{\text{top}}) \ge 0.76$ **and** margin over the second candidate $\ge 0.28$.
2. Search bound reached (18–20 questions evaluated).
3. Candidate set collapses to a single surviving entity.
- **Time Complexity**: Evaluating Information Gain over $K$ unasked questions with $M$ active candidates is $O(K \cdot M \cdot |\text{Answers}|)$, executing in under $1.5\text{ ms}$ for $32 \times 50 \times 5 = 8,000$ operations.

---

### 2. DBMS Focus

#### A. Relational Normalization (1NF, 2NF, 3NF)
1. **1NF (First Normal Form)**:
   - All columns contain atomic, non-multivalued scalar values.
   - Answers are individual domain rows in `character_answers` rather than comma-separated lists or JSON blobs.
2. **2NF (Second Normal Form)**:
   - Eliminates partial dependencies on composite keys.
   - In `character_answers`, the composite primary key is `(character_id, question_id)`. The non-key attribute `answer` depends on the **entire** composite key, not a subset.
3. **3NF (Third Normal Form)**:
   - Eliminates transitive functional dependencies ($X \to Y \to Z$).
   - `game_sessions` stores foreign key references `predicted_character_id` and `actual_character_id` pointing to `characters(id)`, rather than storing character names or descriptions redundantly.

#### B. Integrity Constraints
- **Entity Integrity**: Unique integer `PRIMARY KEY` on `characters`, `questions`, `play_logs`.
- **Referential Integrity**: Foreign keys with `ON DELETE CASCADE` on `character_answers` and `play_logs`, and `ON DELETE SET NULL` on historical sessions.
- **Domain Integrity**: `ENUM('yes', 'no', 'probably', 'probably_not', 'unknown')` strictly constrains allowed answer states.

#### C. Indexing Strategy
- `INDEX idx_char_ans_lookup (question_id, answer)`: Composite B-Tree index accelerating candidate likelihood lookups from $O(N)$ full table scans to indexed index-range scans.
- `INDEX idx_play_logs_session (session_id, step_number)`: Optimizes retrieval of session decision trajectories for DSBD analytics.

#### D. ACID Transactions in Teaching Mode
When the algorithm fails and the user teaches a new character, multiple relational tables must be updated simultaneously:
```sql
START TRANSACTION;
INSERT INTO characters (name, description, category) VALUES (...);
INSERT INTO questions (question_text, category) VALUES (...);
INSERT INTO character_answers (character_id, question_id, answer) VALUES (...);
UPDATE game_sessions SET status = 'guessed_incorrect', actual_character_id = ...;
COMMIT;
```
If any constraint fails (e.g. duplicate character name), the entire operation rolls back cleanly, maintaining database consistency.

---

### 3. DSBD Focus (Data Science & Analytics)

1. **Descriptive Analytics**:
   - Total games played, empirical win rate ($\frac{\text{wins}}{\text{completed}} \times 100\%$), average questions to deduce.
2. **Feature Utility & Question Discrimination**:
   - Ranks questions by usage frequency and discriminative power (entropy reduction per step).
3. **Audit Trail & Convergence Trajectory Logging**:
   - `play_logs` records step-by-step state traces: question ID, user response, remaining candidates, top candidate probability, and timestamp.
   - Users and evaluators can click any historical game to inspect the step-by-step deduction curve.

---

## 🗄️ Database Schema & ER Model

```
┌─────────────────────┐               ┌────────────────────────┐
│     characters      │               │       questions        │
├─────────────────────┤               ├────────────────────────┤
│ id (PK)             │1             1│ id (PK)                │
│ name (UNIQUE)       ├───────┐ ┌─────┤ question_text (UNIQUE) │
│ description         │       │ │     │ category               │
│ category            │       │ │     │ usage_count            │
│ times_played        │       │ │     │ created_at             │
│ times_guessed       │       │ │     └────────────────────────┘
│ created_at          │       │ │
└─────────▲───────────┘       │ │
          │                   │ │
          │              ┌────▼─▼────────────────┐
          │              │   character_answers   │
          │              ├───────────────────────┤
          │              │ character_id (PK, FK) │
          │              │ question_id  (PK, FK) │
          │              │ answer (ENUM)         │
          │              └───────────────────────┘
          │
┌─────────┴───────────┐               ┌────────────────────────┐
│    game_sessions    │1             N│       play_logs        │
├─────────────────────┤───────────────┤ id (PK)                │
│ session_id (PK)     │               │ session_id (FK)        │
│ status (ENUM)       │               │ step_number            │
│ questions_asked     │               │ question_id (FK)       │
│ predicted_char (FK) │               │ user_answer            │
│ actual_char (FK)    │               │ candidate_count        │
│ confidence_score    │               │ top_candidate_id (FK)  │
│ started_at          │               │ top_candidate_prob     │
│ ended_at            │               │ created_at             │
└─────────────────────┘               └────────────────────────┘
```

---

## 📁 Project Structure

```
akinator-mini-project/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── db.js                 # MySQL pool & SQLite fallback adapter
│   │   ├── controllers/
│   │   │   ├── gameController.js     # Session lifecycle & Bayesian updates
│   │   │   ├── analyticsController.js# DSBD metrics & trajectory audit
│   │   │   └── charactersController.js# Relational catalog & SQL join queries
│   │   ├── db/
│   │   │   ├── schema.sql            # Pure MySQL DDL (3NF + Indexes + Constraints)
│   │   │   ├── seed.sql              # Raw SQL seed dump (50 chars, 32 questions)
│   │   │   ├── seedData.js           # Knowledge base source matrix
│   │   │   └── seed.js               # Idempotent batch insertion script
│   │   ├── engine/
│   │   │   └── akinatorEngine.js     # DSA core (Shannon Entropy, Info Gain, Bayes)
│   │   ├── routes/
│   │   │   ├── gameRoutes.js
│   │   │   ├── analyticsRoutes.js
│   │   │   └── characterRoutes.js
│   │   └── server.js                 # Express server & auto-bootstrapper
│   ├── .env.example
│   ├── .env
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx            # Matte navigation & engine status badge
│   │   │   ├── GameView.jsx          # 5-button interface & entropy bar
│   │   │   ├── GuessView.jsx         # Character guess & confidence threshold
│   │   │   ├── TeachingView.jsx      # Dynamic character & question learner
│   │   │   ├── ResultView.jsx        # Win screen with efficiency metrics
│   │   │   ├── AnalyticsDashboard.jsx# DSBD KPI cards, tables & step trajectory modal
│   │   │   ├── CharactersCatalog.jsx # Database explorer & relational join inspector
│   │   │   └── AcademicDocs.jsx      # Comprehensive viva/evaluator reference guide
│   │   ├── services/
│   │   │   └── api.js                # Frontend REST API client
│   │   ├── App.jsx
│   │   ├── index.css                 # Tailwind directives & matte dark styles
│   │   └── main.jsx
│   ├── tailwind.config.js            # Matte palette definitions
│   ├── vite.config.js                # Port 3000 + API proxy to 5001
│   └── package.json
│
├── package.json                      # Root convenience runner
└── README.md
```

---

## 🚀 Setup & Execution Guide

### Prerequisites
- Node.js v20+ (`node -v`)
- MySQL 8.0+ (Optional: if MySQL is not running, the system automatically uses the embedded SQLite adapter without breaking).

### Backend Configuration & MySQL Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Configure your database in `.env`:
   ```ini
   PORT=5001
   DB_HOST=localhost
   DB_PORT=3306
   DB_USER=root
   DB_PASSWORD=your_password
   DB_NAME=akinator_db
   AUTO_SQLITE_FALLBACK=true
   ```
4. Seed the database (Optional; the server will auto-seed if empty):
   ```bash
   npm run seed
   ```
   *(Or import via MySQL CLI: `mysql -u root -p akinator_db < src/db/seed.sql`)*
5. Start the backend:
   ```bash
   npm start
   # or development mode with file watching:
   npm run dev
   ```
   The backend will start on **http://localhost:5001**.

### Frontend Setup

1. Open a new terminal and navigate to `frontend`:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```
4. Open **http://localhost:3000** in your web browser.

### One-Click Embedded SQLite Fallback
For college evaluators testing on machines without an active MySQL daemon:
- The backend detects whether MySQL at `localhost:3306` is reachable.
- If unreachable, it seamlessly activates the built-in **`node:sqlite`** relational engine.
- All identical 3NF schemas, foreign keys, transactions, and queries run identically with zero configuration.

---

## 🔌 API Endpoints Reference

| Method | Endpoint | Description | Focus |
|---|---|---|---|
| `POST` | `/api/game/start` | Starts new session, computes initial entropy and highest Information Gain question | DSA / DBMS |
| `POST` | `/api/game/answer` | Submits answer, performs Bayesian probability update, logs step audit | DSA / DSBD |
| `POST` | `/api/game/resolve-guess` | Validates guess accuracy, increments character stats, marks session status | DBMS / DSBD |
| `POST` | `/api/game/teach` | Performs ACID transaction inserting new character, question, and answers | DBMS |
| `POST` | `/api/game/restart` | Marks abandoned session and initiates a fresh game | DBMS |
| `GET` | `/api/analytics/summary` | Aggregates KPIs, top characters, useful questions, recent sessions | DSBD |
| `GET` | `/api/analytics/session/:id` | Returns step-by-step decision trajectory and probability progression | DSBD |
| `GET` | `/api/characters` | Lists characters with search and category filtering | DBMS |
| `GET` | `/api/characters/:id` | Retrieves character profile with mapped questions (Relational JOIN) | DBMS |
| `GET` | `/api/health` | Returns backend online status, uptime, and active DB engine | Systems |
| `POST` | `/api/admin/verify` | Validates administrator passkey (`x-admin-key`) | Security |
| `DELETE` | `/api/admin/characters/:id` | Permanently deletes a specific character and cascades to answers | DBMS Admin |
| `DELETE` | `/api/admin/questions/:id` | Permanently deletes a question and cascades to answers | DBMS Admin |
| `DELETE` | `/api/admin/sessions/:id` | Deletes a specific game session and its step audit logs | DSBD Admin |
| `POST` | `/api/admin/characters/:id/reset-stats` | Resets play and guess counters for a character | DBMS Admin |

---

## 🛡️ Data Administrator Guide (Deleting & Managing Data)

Only you (the Data Administrator) can selectively delete characters, questions, and play sessions.

### Method 1: Using the Built-In Admin Interface (Web UI)
1. Navigate to the **Characters** tab in the web UI.
2. In the top-right header, click **"Admin Login"**.
3. Enter your Administrator Passkey (default is `admin123`, configured via `ADMIN_KEY` in `backend/.env`).
4. Once verified, **"Admin Mode: ON"** activates:
   - Each character card displays a red **"Delete"** button with a confirmation safeguard dialog.
   - In the **Analytics** tab, recent gameplay sessions display a red trash icon to delete specific audit logs.
5. Deleting a character automatically cascades and purges its relational mappings from `character_answers` and dynamically reloads the inference engine in real time.

### Method 2: Direct SQL Commands (Terminal / Workbench)
If connected directly via MySQL CLI, MySQL Workbench, or SQLite:

```sql
-- 1. Delete a specific character by ID (Cascades to character_answers automatically)
DELETE FROM characters WHERE id = 15;

-- 2. Delete a specific character by Name
DELETE FROM characters WHERE name = 'Walter White';

-- 3. Delete a specific question
DELETE FROM questions WHERE id = 24;

-- 4. Delete a specific gameplay session from analytics
DELETE FROM game_sessions WHERE session_id = 'YOUR_SESSION_UUID';

-- 5. Reset gameplay statistics for a specific character
UPDATE characters SET times_played = 0, times_guessed = 0 WHERE id = 15;
```

## 🎓 Evaluation & Viva Questions Guide

| Potential Evaluator Question | Recommended Student Answer |
|---|---|
| **Why not build a static decision tree?** | A static decision tree over 32 questions and 50 characters has combinatorial branching ($3^{32}$ states) and cannot adapt when new characters are taught. Our dynamic Information Gain calculation constructs the optimal path greedily at runtime in $O(K \cdot M)$. |
| **How does the system handle "Probably" or "Don't Know"?** | Using Bayesian inference with a fuzzy likelihood matrix. "Probably" grants partial support ($0.85$), "Don't Know" remains neutral ($0.50$), and strict contradictions are downweighted ($0.04$) without binary deletion, allowing error recovery. |
| **What Normal Form is the database in?** | The schema is strictly in **3NF**. `character_answers` is in 2NF with composite key `(character_id, question_id)`. Transitive dependencies are removed by linking foreign keys directly across entities. |
| **Why is the composite index on `character_answers` necessary?** | Filtering candidates by question and answer during probability updates requires looking up character mappings. A composite B-Tree index on `(question_id, answer)` enables logarithmic range lookups instead of scanning the entire table. |
| **How are ACID properties maintained in Teaching Mode?** | Dynamic insertion wraps character insertion, question insertion, and answer matrix linking inside an atomic database transaction (`withTransaction`). If an error occurs, the transaction rolls back completely. |
