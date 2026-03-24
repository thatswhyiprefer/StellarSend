# PRD — StellarSend: Cross-Border Remittance dApp
**Version:** 1.0
**Chain:** Stellar Testnet
**Smart Contract:** Soroban (Rust)
**Frontend:** React + Vite + shadcn/ui + Magic UI
**Wallet:** Freighter
**Target Users:** Migrant workers sending money home to family

---

## 1. Problem Statement

281 million migrants worldwide send money home to support their families. The average global
remittance fee is 6.2% — on a $300 transfer that is $18.60 taken from a family in poverty.
Corridors like US → Nigeria or US → Philippines can charge 8–12%. Transfers take 3–5 business
days via Western Union or MoneyGram. The World Bank estimates $48 billion is lost to fees
annually. These fees are effectively a tax on the world's most financially vulnerable people.

Stellar was purpose-built for this exact problem: near-zero fees (~$0.00001 per transaction),
3–5 second finality, and native USDC support for stable-value transfers. StellarSend is a
remittance dApp where a sender locks XLM into an escrow contract, specifies a recipient wallet
and an optional memo (name + country), and the recipient claims it — all on-chain, all within
seconds, for fractions of a cent.

---

## 2. Goals

- Let a **sender** lock XLM into an on-chain escrow tied to a recipient address.
- Let the **recipient** claim their transfer at any time by connecting their wallet.
- Allow the **sender** to cancel an unclaimed transfer and reclaim funds.
- Show a live transfer fee comparison (StellarSend vs Western Union vs MoneyGram).
- Display a real-time transfer tracker with status: Sent → Pending Claim → Claimed.
- UI should feel warm, trustworthy, human — not cold DeFi. Built for real people.

---

## 3. Non-Goals

- No fiat on-ramp or off-ramp (XLM only for MVP).
- No KYC or identity verification.
- No exchange rate oracle (XLM amount is fixed at send time).
- No push notifications or email alerts.
- No multi-hop routing.
- No mainnet deployment in MVP.
- No mobile app (web only).

---

## 4. Tech Stack

| Layer            | Technology                            |
|------------------|---------------------------------------|
| Smart Contract   | Rust + `soroban-sdk`                  |
| Blockchain       | Stellar Testnet                       |
| Deploy           | Soroban CLI                           |
| Frontend         | React + Vite                          |
| UI Components    | shadcn/ui + Magic UI                  |
| Wallet           | Freighter (`@stellar/freighter-api`)  |
| Stellar SDK      | `@stellar/stellar-sdk`                |
| Styling          | Tailwind CSS v3                       |
| Icons            | Lucide React                          |

---

## 5. Smart Contract Spec

### 5.1 File Structure

```
contract/
├── Cargo.toml
└── src/
    └── lib.rs
```

### 5.2 Constants

```rust
const PLATFORM_FEE_BPS: u64 = 10;       // 0.1% platform fee (kept in contract)
const EXPIRY_LEDGERS: u64 = 1_036_800;  // ~60 days before sender can cancel
```

### 5.3 Data Structures

```rust
// A single pending transfer
pub struct Transfer {
    pub sender: Address,
    pub recipient: Address,
    pub amount: i128,           // XLM in stroops (net, after fee)
    pub fee: i128,              // platform fee in stroops
    pub memo: String,           // optional sender note, max 60 chars
    pub created_ledger: u64,
    pub expiry_ledger: u64,
    pub claimed: bool,
}

// Global stats
pub struct Stats {
    pub total_transfers: u64,
    pub total_volume: i128,     // total XLM sent in stroops
    pub total_fees: i128,       // accumulated platform fees
}
```

### 5.4 Storage Keys

```
"transfer_{transfer_id}"   → Transfer struct
"transfers_by_recipient_{address}"  → Vec<u64> (list of transfer IDs)
"transfers_by_sender_{address}"     → Vec<u64> (list of transfer IDs)
"next_transfer_id"          → u64 (auto-incrementing counter)
"stats"                     → Stats struct
```

### 5.5 Contract Functions

---

#### `send(env, sender: Address, recipient: Address, amount: i128, memo: String) -> u64`
- Requires `sender.require_auth()`
- Panics if `amount <= 0`
- Panics if `memo.len() > 60`
- Panics if sender == recipient
- Calculate fee: `fee = amount * PLATFORM_FEE_BPS / 10_000`
- Net amount to recipient: `net = amount - fee`
- Transfer full `amount` XLM from sender to contract
- Generate transfer ID: read and increment `next_transfer_id`
- Store `Transfer { sender, recipient, amount: net, fee, memo, created_ledger: now, expiry_ledger: now + EXPIRY_LEDGERS, claimed: false }`
- Append transfer ID to sender's and recipient's index lists
- Update stats: `total_transfers += 1`, `total_volume += net`, `total_fees += fee`
- Emit event: `("send", transfer_id, sender, recipient, net)`
- Return `transfer_id`

---

#### `claim(env, recipient: Address, transfer_id: u64)`
- Requires `recipient.require_auth()`
- Read transfer by ID — panic if not found
- Panic if `transfer.recipient != recipient` ("Not your transfer")
- Panic if `transfer.claimed == true` ("Already claimed")
- Mark `transfer.claimed = true`
- Transfer `transfer.amount` XLM from contract to recipient
- Emit event: `("claim", transfer_id, recipient, transfer.amount)`

---

#### `cancel(env, sender: Address, transfer_id: u64)`
- Requires `sender.require_auth()`
- Read transfer by ID — panic if not found
- Panic if `transfer.sender != sender` ("Not your transfer")
- Panic if `transfer.claimed == true` ("Already claimed")
- Panic if `current_ledger < transfer.expiry_ledger` ("Transfer not yet expired")
- Mark `transfer.claimed = true` (prevent double-cancel)
- Transfer `transfer.amount + transfer.fee` back to sender (full refund)
- Emit event: `("cancel", transfer_id, sender)`

---

#### `get_transfer(env, transfer_id: u64) -> Option<Transfer>` *(view)*
- Returns transfer by ID or None

#### `get_incoming(env, recipient: Address) -> Vec<Transfer>` *(view)*
- Returns all transfers where recipient matches (claimed + unclaimed)

#### `get_outgoing(env, sender: Address) -> Vec<Transfer>` *(view)*
- Returns all transfers sent by this address

#### `get_stats(env) -> Stats` *(view)*
- Returns global platform stats

---

### 5.6 Cargo.toml

```toml
[package]
name = "stellar-send"
version = "0.1.0"
edition = "2021"

[lib]
crate-type = ["cdylib"]

[dependencies]
soroban-sdk = { version = "20.0.0" }
```

---

## 6. Frontend Spec

### 6.1 File Structure

```
frontend/
├── index.html
├── package.json
├── vite.config.js
├── tailwind.config.js
├── components.json
├── .env
└── src/
    ├── main.jsx
    ├── App.jsx
    ├── index.css
    ├── lib/
    │   ├── stellar.js          ← contract helpers, Freighter
    │   └── utils.js            ← format XLM, truncate address, country flags
    └── components/
        ├── ui/                 ← shadcn components
        ├── magicui/            ← Magic UI components
        ├── Header.jsx
        ├── HeroStats.jsx
        ├── FeeComparison.jsx
        ├── SendPanel.jsx
        ├── ClaimPanel.jsx
        ├── TransferHistory.jsx
        ├── TransferCard.jsx
        └── TransferTracker.jsx
```

### 6.2 Design Direction

This is NOT a cold DeFi app. The users are migrant workers — nurses, construction workers,
domestic workers — sending money to their mothers, children, spouses. The design must feel:

- **Warm and human** — not sterile fintech, not crypto-bro dark mode
- **Light theme** — warm white (#FAFAF7) background, cream card surfaces (#FFFEF9)
- **Accent colors** — deep teal (#0D9488) as primary, warm amber (#F59E0B) as highlight
- **Typography** — `Playfair Display` for headlines (warmth, trust), `DM Sans` for body
- **Emotional** — show flags, show "sent with love", show savings vs legacy providers
- **Fast-feeling** — animated transfer tracker, instant feedback, no loading spinners > 1s

### 6.3 Magic UI Components

- `NumberTicker` — animate total volume and total transfers saved in HeroStats
- `ShimmerButton` — "Send Money →" primary CTA in warm teal
- `BorderBeam` — glowing border on unclaimed transfer cards in recipient inbox
- `AnimatedGradientText` — "Save up to 98% on fees" headline in hero
- `BlurFade` — staggered card reveal on history load
- `Confetti` — burst animation when recipient successfully claims a transfer
- `Timeline` — transfer status tracker (Sent → Pending → Claimed)
- `Marquee` — scrolling ticker of recent transfers (anonymized: "🇳🇬 Lagos received 50 XLM · 🇵🇭 Manila received 120 XLM · ...")

### 6.4 shadcn Components

Card, CardHeader, CardContent, CardFooter, Tabs, TabsList, TabsTrigger, TabsContent,
Input, Button, Badge, Separator, Avatar, Tooltip, Toaster, useToast, Dialog,
DialogContent, DialogHeader, DialogTitle, DialogDescription

---

### 6.5 Page Layout

```
┌────────────────────────────────────────────────────────────────┐
│  🌍 StellarSend          [Stellar Testnet]    [Connect Wallet] │
├────────────────────────────────────────────────────────────────┤
│                                                                │
│  "Send money home.          [AnimatedGradientText]             │
│   Not fees."                "Save up to 98% on fees"          │
│                                                                │
│  ┌──────────────┐  ┌──────────────┐  ┌────────────────────┐   │
│  │ Total Sent   │  │ Avg Fee      │  │ Avg Settlement     │   │
│  │ 12,400 XLM   │  │ 0.1%         │  │ < 5 seconds        │   │
│  │ [NumberTick] │  │ vs 6.2% avg  │  │ vs 3-5 days        │   │
│  └──────────────┘  └──────────────┘  └────────────────────┘   │
│                                                                │
│  [Marquee: recent transfers ticker]                            │
│                                                                │
│  ┌────────────────────────────────────────────────────────┐    │
│  │  [Send Money]  [Claim Transfer]  [History]   (Tabs)    │    │
│  │  ──────────────────────────────────────────────────    │    │
│  │                                                        │    │
│  │  SEND TAB:                                             │    │
│  │  Recipient Address: [________________________]         │    │
│  │  Amount (XLM):      [________________________]         │    │
│  │  Note (optional):   [________________________]  60ch   │    │
│  │                                                        │    │
│  │  ┌─────────────────────────────────────────────────┐  │    │
│  │  │ Fee Breakdown                                    │  │    │
│  │  │ You send:        120 XLM                         │  │    │
│  │  │ Platform fee:    0.12 XLM (0.1%)                 │  │    │
│  │  │ Recipient gets:  119.88 XLM                      │  │    │
│  │  │ ─────────────────────────────────────────────── │  │    │
│  │  │ Western Union would charge: ~7.44 XLM (6.2%)    │  │    │
│  │  │ You save: 7.32 XLM 💚                            │  │    │
│  │  └─────────────────────────────────────────────────┘  │    │
│  │                                                        │    │
│  │  [ShimmerButton: Send Money →]                         │    │
│  │                                                        │    │
│  │  CLAIM TAB:                                            │    │
│  │  Unclaimed transfers for your wallet:                  │    │
│  │  ┌───────────────────────────────┐ [BorderBeam]        │    │
│  │  │ From: GABC...XYZ              │                     │    │
│  │  │ Amount: 50 XLM                │                     │    │
│  │  │ Note: "For your birthday 🎂"  │                     │    │
│  │  │ Sent: 2 hours ago             │                     │    │
│  │  │ [Claim Now →]                 │                     │    │
│  │  └───────────────────────────────┘                     │    │
│  │                                                        │    │
│  │  HISTORY TAB:                                          │    │
│  │  [Timeline of sent/received transfers with status]     │    │
│  └────────────────────────────────────────────────────────┘    │
└────────────────────────────────────────────────────────────────┘
```

---

### 6.6 Component Specs

#### `Header.jsx`
- Logo: globe emoji + "StellarSend" in Playfair Display, deep teal
- Tagline: "Fast. Cheap. Human."
- Right side: shadcn Badge "Testnet" + Freighter connect button
- When connected: show truncated address + green dot indicator

#### `HeroStats.jsx`
- Three stat cards with warm cream background and teal accent borders
- Total XLM Volume: `NumberTicker` animated
- Platform fee: static "0.1%" with "vs industry avg 6.2%" subtitle in muted text
- Settlement time: static "< 5 sec" with "vs 3–5 days" subtitle
- Below stats: `Marquee` component scrolling anonymized recent transfer activity
  - Format: "🇳🇬 Lagos received 50 XLM · 🇵🇭 Manila received 120 XLM · 🇮🇳 Mumbai received 200 XLM"
  - Use hardcoded sample data if no live transfers yet

#### `FeeComparison.jsx` (inside Send tab, updates live as user types amount)
- Renders a small shadcn Card with breakdown table:
  - You send: X XLM
  - StellarSend fee (0.1%): X XLM
  - Recipient gets: X XLM (in bold teal)
  - Separator
  - Western Union equivalent fee (6.2%): X XLM (in muted red)
  - MoneyGram equivalent fee (5.0%): X XLM (in muted red)
  - **You save: X XLM** (in bold green with 💚 emoji)
- Only show when amount > 0

#### `SendPanel.jsx`
- Input: Recipient Stellar address (G... format validation)
- Input: Amount in XLM (number, min 1)
- Textarea: Optional memo/note (max 60 chars, live counter)
- `FeeComparison` renders below inputs live
- `ShimmerButton` "Send Money →" (teal shimmer): calls `send(sender, recipient, amount, memo)`
- On success: show shadcn Dialog with transfer ID and success message
  - "Transfer #42 sent! Recipient can claim anytime."
  - Show transfer ID prominently so sender can share it

#### `ClaimPanel.jsx`
- On wallet connect: auto-fetch `get_incoming(recipient)` and filter unclaimed
- Each unclaimed transfer renders as a `TransferCard` with `BorderBeam` glow
- `TransferCard` shows: sender (truncated), amount (bold, large), memo, time ago
- `ShimmerButton` "Claim Now →" on each card: calls `claim(recipient, transfer_id)`
- On claim success: trigger Magic UI `Confetti` burst animation + toast "🎉 Claimed!"
- Empty state: warm illustration placeholder "No pending transfers" with subtitle
  "Share your wallet address to receive money instantly"

#### `TransferHistory.jsx`
- Two sub-tabs: "Sent" and "Received"
- Fetch `get_outgoing(sender)` and `get_incoming(recipient)` on load
- Each transfer renders as a `TransferCard` (compact version)
- Status badge: "Pending Claim" (amber), "Claimed" (green), "Expired" (muted)
- `BlurFade` staggered animation on list render
- Show `TransferTracker` when a card is clicked/expanded

#### `TransferTracker.jsx`
- Magic UI `Timeline` component with 3 steps:
  1. ✅ "Sent" — timestamp of creation ledger
  2. ⏳ "Pending Claim" — shows expiry countdown
  3. ✅ "Claimed" — timestamp (if claimed)
- If expired and unclaimed: step 2 shows "⚠ Expired — sender can now cancel"

---

### 6.7 stellar.js Helpers

```javascript
const getServer = () => new SorobanRpc.Server(import.meta.env.VITE_SOROBAN_RPC_URL)

// Read-only simulate
async function simulateCall(method, args) { ... }

// Sign with Freighter + submit
async function invokeContract(method, args, signerAddress) { ... }

// Formatting helpers
function stroopsToXlm(stroops) { return (Number(stroops) / 10_000_000).toFixed(4) }
function xlmToStroops(xlm) { return Math.floor(parseFloat(xlm) * 10_000_000) }
function truncateAddress(addr) { return addr.slice(0,4) + '...' + addr.slice(-4) }
function ledgerToTimeAgo(ledger, currentLedger) {
  const secondsAgo = (currentLedger - ledger) * 6  // ~6s per ledger
  // return human readable: "2 hours ago", "3 days ago" etc
}
```

### 6.8 utils.js — Country Flag Helper

```javascript
// Map common Stellar testnet corridors to flag emojis for the Marquee
const CORRIDOR_FLAGS = {
  'NG': '🇳🇬', 'PH': '🇵🇭', 'IN': '🇮🇳', 'MX': '🇲🇽',
  'BD': '🇧🇩', 'PK': '🇵🇰', 'ET': '🇪🇹', 'VN': '🇻🇳'
}
```

---

### 6.9 Environment Variables

```env
VITE_CONTRACT_ID=
VITE_NETWORK_PASSPHRASE=Test SDF Network ; September 2015
VITE_HORIZON_URL=https://horizon-testnet.stellar.org
VITE_SOROBAN_RPC_URL=https://soroban-testnet.stellar.org
```

---

## 7. User Flows

### 7.1 Sender Flow
1. Connect Freighter wallet
2. Go to "Send Money" tab
3. Paste recipient's Stellar wallet address
4. Enter XLM amount — fee breakdown appears live
5. Add optional note ("Happy birthday Mama 🎂")
6. Click "Send Money →" → Freighter signs
7. Contract locks XLM in escrow
8. Dialog appears with Transfer ID — sender shares address with recipient
9. Transfer appears in History tab as "Pending Claim"

### 7.2 Recipient Flow
1. Connect Freighter wallet
2. Go to "Claim Transfer" tab
3. See pending transfer card with sender, amount, note
4. Click "Claim Now →" → Freighter signs
5. Confetti burst + "Claimed!" toast
6. XLM lands in wallet within seconds

### 7.3 Cancellation Flow
1. Sender goes to History tab
2. Sees expired unclaimed transfer
3. Clicks "Cancel & Refund" (only shown after expiry)
4. Freighter signs → full refund returned to sender

---

## 8. Error States

| Scenario                         | UI Response                                          |
|----------------------------------|------------------------------------------------------|
| Freighter not installed          | Toast with link to install Freighter                 |
| Invalid recipient address        | Inline validation "Invalid Stellar address"          |
| Sender == recipient              | Inline error "Cannot send to yourself"               |
| Amount = 0 or negative           | Send button disabled                                 |
| Memo > 60 chars                  | Char counter turns red, send disabled                |
| Transfer already claimed         | Badge "Already Claimed", claim button hidden         |
| Transfer not yet expired         | Cancel button hidden with tooltip showing expiry     |
| Insufficient wallet balance      | Toast "Insufficient XLM balance"                     |
| Network error                    | Toast "Network error — please try again"             |

---

## 9. Package.json Dependencies

```json
{
  "dependencies": {
    "@stellar/stellar-sdk": "^12.0.0",
    "@stellar/freighter-api": "^2.0.0",
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "tailwindcss": "^3.4.0",
    "class-variance-authority": "^0.7.0",
    "clsx": "^2.1.0",
    "tailwind-merge": "^2.2.0",
    "lucide-react": "^0.400.0",
    "@radix-ui/react-tabs": "^1.0.4",
    "@radix-ui/react-dialog": "^1.0.5",
    "@radix-ui/react-tooltip": "^1.0.7",
    "@radix-ui/react-separator": "^1.0.3",
    "@radix-ui/react-toast": "^1.1.5",
    "canvas-confetti": "^1.9.2"
  },
  "devDependencies": {
    "vite": "^5.0.0",
    "@vitejs/plugin-react": "^4.2.0"
  }
}
```

---

## 10. Deployment Steps

```bash
# 1. Build contract
cd contract
cargo build --target wasm32-unknown-unknown --release

# 2. Deploy to Testnet
soroban contract deploy \
  --wasm target/wasm32-unknown-unknown/release/stellar_send.wasm \
  --network testnet \
  --source <your-secret-key>

# 3. Paste contract ID → frontend .env → VITE_CONTRACT_ID

# 4. Setup frontend
cd frontend
npx shadcn@latest init   # choose: TypeScript=no, Tailwind=yes, dark=no (light theme)
npx shadcn@latest add card tabs input button badge separator avatar tooltip toast dialog

# 5. Install Magic UI components from magicui.design:
# NumberTicker, ShimmerButton, BorderBeam, AnimatedGradientText,
# BlurFade, Marquee, Timeline, Confetti

# 6. Run dev server
npm install && npm run dev
```

---

## 11. Impact Metrics (to display on the app)

Show these stats in the HeroStats section to communicate real-world impact:

- **Total XLM transferred** via the platform
- **Total fees saved** vs Western Union (calculated as: volume * 0.062 - volume * 0.001)
- **Total transfers completed**
- **Average settlement time:** "< 5 seconds"

---

## 12. Out of Scope (Future V2)

- Fiat on-ramp integration (MoneyGram On-Ramp API, Ramp Network)
- USDC transfers on Stellar for stable-value remittances
- Exchange rate display (XLM/USD, XLM/PHP, XLM/NGN)
- SMS/WhatsApp recipient notification when transfer arrives
- QR code for recipient wallet sharing
- Mobile-responsive PWA with offline support
- Recurring scheduled transfers
- Mainnet deployment with security audit
- KYC/AML compliance layer for regulated corridors
- Multi-language support (Tagalog, Hindi, Hausa, Spanish)
