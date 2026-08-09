# ClaimGraph AI

**Insurance Fraud Investigation Platform** — powered by a graph database (CognoDB).

> Detect fraud rings, shared identities, and suspicious claim patterns through multi-hop graph traversal — something a relational database cannot do efficiently.

**Built by [Sai Krishna Muppuri](https://saikrishna-dev.vercel.app)**

---

## Why a Graph Database?

Insurance fraud rarely lives in a single claim. It hides in **connections**:

- Customer A and Customer B share a phone number
- Both used the same flagged repair shop
- The vehicle was previously claimed under a different owner

In a relational schema, surfacing this requires **5+ self-joins across multiple tables** — expensive, brittle, and hard to extend. Every new fraud signal means a new join.

In CognoDB (openCypher), the same question is a **single multi-hop traversal**:

```cypher
MATCH (c:Claim {id: $id})-[:FILED_BY]->(cust:Customer)-[:USES_PHONE]->(p:Phone)
      <-[:USES_PHONE]-(other:Customer)<-[:FILED_BY]-(c2:Claim)
WHERE c <> c2
RETURN cust, p, other, c2
```

Graph databases are the **industry standard for fraud detection** (Neo4j, Amazon Neptune) precisely because fraud is a *network problem*, not a row problem. The graph model also makes it trivial to add new fraud signals — just add a new relationship type, no schema migration needed.

---

## Data Model

```mermaid
graph LR
  Claim(["🧾 Claim\nid · amount · type · status · date"])
  Customer(["👤 Customer\nid · name · age · risk_score"])
  Vehicle(["🚗 Vehicle\nid · plate · make · model · year"])
  RepairShop(["🔧 RepairShop\nid · name · location · flagged"])
  Phone(["📱 Phone\nnumber"])
  Address(["🏠 Address\nstreet · city · pincode"])
  BankAccount(["🏦 BankAccount\naccount_number · bank_name"])

  Claim -->|FILED_BY| Customer
  Claim -->|INVOLVES_VEHICLE| Vehicle
  Claim -->|REPAIRED_AT| RepairShop
  Customer -->|USES_PHONE| Phone
  Customer -->|LIVES_AT| Address
  Customer -->|HAS_ACCOUNT| BankAccount
  RepairShop -->|SERVICED| Customer
```

### Node Properties

| Node | Key Properties |
|---|---|
| `Claim` | `id`, `amount`, `type`, `status`, `date` |
| `Customer` | `id`, `name`, `age`, `risk_score` |
| `Vehicle` | `id`, `plate`, `make`, `model`, `year` |
| `RepairShop` | `id`, `name`, `location`, `flagged` |
| `Phone` | `number` |
| `Address` | `street`, `city`, `pincode` |
| `BankAccount` | `account_number`, `bank_name` |

---

## Setup

### 1. CognoDB Instance
1. Sign up at https://console.cognodb.com/signup (free, no credit card)
2. Create a free `c0` instance and pick a region — provisions in under a minute
3. Copy your `bolt+s://` URI and password (shown once — save it immediately)

### 2. Environment Variables
```bash
cp .env.example .env.local
# Fill in your CognoDB credentials
```

```env
NEO4J_URI=bolt+s://<your-instance-id>.databases.cognodb.com
NEO4J_USER=cognodb
NEO4J_PASSWORD=<your_password>
```

> `.env.local` is in `.gitignore` and is never committed.

### 3. Install & Run
```bash
npm install
npm run dev
```

Open http://localhost:3000

### 4. Seed the Database
Click **"Seed Database"** on the dashboard, or:
```bash
curl -X POST http://localhost:3000/api/seed
```

This creates **8 customers, 9 claims, 5 vehicles, 4 repair shops, 3 phone numbers, 4 addresses, 4 bank accounts** — with 3 detectable fraud rings embedded in the data.

---

## Key Queries

All queries use **parameterised Cypher** via the official `neo4j-driver` — no string concatenation.

### 1. Multi-hop traversal — claim connections (2–4 hops)
```cypher
MATCH (c:Claim {id: $id})-[r:FILED_BY]->(b:Customer) RETURN c, r, b
MATCH (c:Claim {id: $id})-[r:INVOLVES_VEHICLE]->(b:Vehicle) RETURN c, r, b
MATCH (c:Claim {id: $id})-[r:REPAIRED_AT]->(b:RepairShop) RETURN c, r, b
```
Traverses from a claim outward to all connected entities across multiple hops, building the full connection graph.

### 2. Shared phone detection — awkward in SQL
```cypher
MATCH (c:Claim {id: $id})-[:FILED_BY]->(cust:Customer)-[:USES_PHONE]->(p:Phone)
      <-[:USES_PHONE]-(other:Customer)<-[:FILED_BY]-(c2:Claim)
WHERE c <> c2
RETURN cust, p, other, c2
```
In SQL this requires a self-join on customers, joined to a phone table, joined back to claims — 3 joins minimum. In Cypher it reads like the question itself.

### 3. Fraud ring detection — graph traversal
```cypher
MATCH (c:Claim {id: $id})-[:FILED_BY]->(start:Customer)
MATCH path = (start)
  -[:USES_PHONE|LIVES_AT|HAS_ACCOUNT*1..4]-
  (connected:Customer)
WHERE start <> connected
RETURN connected, length(path) AS depth
```
Finds all customers reachable from the claim's customer within 4 hops through shared identifiers. A relational database has no native concept of variable-depth traversal.

### 4. Shared bank account detection
```cypher
MATCH (c:Claim {id: $id})-[:FILED_BY]->(cust:Customer)-[:HAS_ACCOUNT]->(b:BankAccount)
      <-[:HAS_ACCOUNT]-(other:Customer)
WHERE cust <> other
RETURN count(DISTINCT other) AS count
```

### 5. Flagged repair shop check
```cypher
MATCH (c:Claim {id: $id})-[:REPAIRED_AT]->(shop:RepairShop)
WHERE shop.flagged = true
RETURN count(shop) AS count
```

---

## Risk Scoring Engine

Each fraud indicator contributes a weighted score:

| Indicator | Points | Severity |
|---|---|---|
| Shared phone number | +2 | High |
| Shared address | +2 | High |
| Shared repair shop | +2 | High |
| Vehicle in previous claims | +3 | Critical |
| Flagged repair shop | +3 | Critical |
| Shared bank account | +3 | Critical |
| Fraud ring detected | +5 | Critical |

**Score → Risk Level:** `0–2 = Low` · `3–5 = Medium` · `6–9 = High` · `10+ = Critical`

---

## Try These Claims

| Claim ID | Risk | Fraud Signals |
|---|---|---|
| `CLM-1042` | 🟠 High | Shared phone, flagged shop, repeat vehicle |
| `CLM-1006` | 🔴 Critical | Flagged shop, fraud ring (3 connected customers) |
| `CLM-1008` | 🔴 Critical | Shared bank account, flagged shop, shared phone |
| `CLM-1002` | 🟡 Medium | Flagged repair shop |

---

## Project Structure

```
app/
  page.jsx              # Dashboard — claims list + stats
  investigate/
    page.jsx            # Investigation page — search + graph + risk
  api/
    claims-list/        # GET all claims
    claims/[id]/        # GET single claim details
    graph/[id]/         # GET node/edge data for graph visualisation
    risk/[id]/          # GET risk score + indicators
    fraud-ring/[id]/    # GET connected fraud network
    seed/               # POST seed database
components/
  ClaimSearch.jsx       # Search bar with quick-access buttons
  ClaimDetails.jsx      # Claim / customer / vehicle / shop panels
  RiskPanel.jsx         # Risk score + indicator breakdown
  ConnectionGraph.jsx   # React Flow graph visualisation
  FraudRingAlert.jsx    # Fraud network alert banner
lib/
  neo4j.js              # CognoDB driver singleton + runQuery helper
  risk-engine.js        # Scoring logic + colour helpers
```

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 14 (App Router) |
| Database | CognoDB (openCypher, Bolt 5.x) |
| DB Driver | `neo4j-driver` (official) |
| UI | Tailwind CSS |
| Graph Visualisation | React Flow |
| Icons | Lucide React |
| Hosting | Vercel |

---

## Architecture Notes

- **Driver singleton** — `lib/neo4j.js` creates one driver instance reused across all API routes, avoiding connection pool exhaustion on the free CognoDB tier
- **Server-side only** — all Cypher queries run in Next.js API routes; the browser never touches the database directly
- **Graceful degradation** — every API route catches driver errors and returns structured JSON error responses; the UI shows contextual error states rather than crashing
- **Parameterised queries** — every Cypher statement uses `$param` placeholders via the driver; no string interpolation anywhere in the codebase

---

## Screenshots

### Dashboard
![Dashboard](screenshots/dashboard.png)

### Claim Investigation
![Investigation](screenshots/investigate.png)

### Fraud Ring Alert
![Fraud Ring](screenshots/fraud-ring.png)

### Connection Graph
![Graph](screenshots/graph.png)

---

## Live Demo

🔗 **[claimgraph-ai.vercel.app](https://claimgraph-ai.vercel.app)**

## Screen Recording

🎥 **[Watch Demo Recording](https://drive.google.com/file/d/1ZjBsZCIYBC23sxsxyLixaNv045ej07KQ/view?usp=sharing)**

---

## Roadmap — AI Features

The current fraud detection is rule-based (weighted scoring). The natural next step is replacing and augmenting it with real AI:

| Feature | Description |
|---|---|
| **AI Investigation Summary** | Send claim context + risk indicators to Amazon Bedrock (Claude) and get a natural language fraud investigation report |
| **Anomaly Detection** | Train an ML model on historical claims to flag unusual amounts, dates, and patterns beyond hardcoded rules |
| **Graph Neural Network (GNN)** | Use a GNN to classify nodes as fraudulent based on their position and connections in the graph — the state of the art for fraud detection |
| **Natural Language Queries** | "Show me all claims with shared phones in Mumbai" → LLM converts to Cypher and queries the graph |
| **Dynamic Risk Weights** | Replace hardcoded point weights with a model trained on confirmed fraud outcomes |
| **Real-time Alerts** | Stream new claims through the risk engine and trigger alerts when score exceeds threshold |

> A graph database is the ideal foundation for all of these — the relationships are already modelled, the GNN just needs to walk them.
