# StellarSend

A full-stack Web3 remittance dApp on the Stellar Testnet. 
The mission: let migrant workers send money home in seconds for 0.1% fees instead of 6–12% charged by legacy providers.

## Deployment Details

- **Smart Contract ID**: `CDAYSZI5FNPPPZIKHXXI4VWQMM57T34YQDHYKFXASKBJMJQUJAXDTQX2`
- **Network**: Stellar Testnet

## Preview

### Dashboard
![Dashboard Preview 1](./screenshots/Dashboard_Preview_1.png)
![Dashboard Preview 2](./screenshots/Dashboard_Preview_2.png)

### Stellar Labs
![Stellar Labs Screenshot](./screenshots/stellar_lab.png)

## Tech Stack
- **Smart Contract**: Rust, Soroban SDK
- **Frontend**: React, Vite, Tailwind CSS, shadcn/ui, Magic UI

## Quick Start

### 1. Smart Contract
To build and deploy the smart contract on the Stellar Testnet:

```bash
cd contract
cargo build --target wasm32-unknown-unknown --release
soroban contract deploy --wasm target/wasm32-unknown-unknown/release/stellar_send_contract.wasm --network testnet --source <key>
```
*Note: Copy the contract ID output and add it to `frontend/.env`*

### 2. Frontend
Configure your `.env` variables inside the `frontend/` directory (use the provided `VITE_CONTRACT_ID` from the deploy step):

```env
VITE_CONTRACT_ID=YOUR_CONTRACT_ID_HERE
VITE_NETWORK_PASSPHRASE=Test SDF Network ; September 2015
VITE_HORIZON_URL=https://horizon-testnet.stellar.org
VITE_SOROBAN_RPC_URL=https://soroban-testnet.stellar.org
```

Run the development server natively:

```bash
cd frontend
npm install
npm run dev
```

## Features
- Save up to 98% on transfer fees using Stellar's near-instant network.
- Human-centric design built with Playfair Display & DM Sans fonts.
- Built-in transfer tracking to see the lifecycle of remittance.
- Freighter Native integration.

Built with 💚 for real people, making real impact.
