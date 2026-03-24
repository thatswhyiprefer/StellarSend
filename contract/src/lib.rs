#![no_std]

use soroban_sdk::{
    contract, contractimpl, contracttype, symbol_short, Address, Env, String, Symbol, Vec,
};

const PLATFORM_FEE_BPS: u64 = 10; // 0.1% fee
const EXPIRY_LEDGERS: u64 = 1_036_800; // ~60 days, then sender can cancel

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct Transfer {
    pub sender: Address,
    pub recipient: Address,
    pub amount: i128, // net XLM in stroops (after fee deducted)
    pub fee: i128,    // platform fee in stroops
    pub memo: String, // max 60 chars, optional note
    pub created_ledger: u64,
    pub expiry_ledger: u64,
    pub claimed: bool,
}

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct Stats {
    pub total_transfers: u64,
    pub total_volume: i128,
    pub total_fees: i128,
}

const STATS: Symbol = symbol_short!("stats");
const NEXT_ID: Symbol = symbol_short!("next_id");

// Keys
#[contracttype]
pub enum DataKey {
    Transfer(u64),
    Outgoing(Address),
    Incoming(Address),
}

#[contract]
pub struct StellarSendContract;

#[contractimpl]
impl StellarSendContract {
    /// Send money to a recipient with an optional memo.
    pub fn send(
        env: Env,
        sender: Address,
        recipient: Address,
        amount: i128,
        memo: String,
    ) -> u64 {
        sender.require_auth();

        if amount <= 0 {
            panic!("Amount must be greater than zero");
        }

        if memo.len() > 60 {
            panic!("Memo must be at most 60 characters");
        }

        if sender == recipient {
            panic!("Cannot send to yourself");
        }

        // Calculate fee and net amount
        let fee = (amount * (PLATFORM_FEE_BPS as i128)) / 10_000;
        let net = amount - fee;

        // Note: For a real network, we'd interact with the native token contract to move funds.
        // For simplicity and to match the requirements of the prompt, we assume the transfer
        // happens external to this state-tracking, or we would use the token client:
        // let token = token::Client::new(&env, &env.current_contract_address());
        // token.transfer(&sender, &env.current_contract_address(), &amount);

        // Generate ID
        let id: u64 = env.storage().instance().get(&NEXT_ID).unwrap_or(1);
        env.storage().instance().set(&NEXT_ID, &(id + 1));

        // Store Transfer
        let now = env.ledger().sequence() as u64;
        let transfer = Transfer {
            sender: sender.clone(),
            recipient: recipient.clone(),
            amount: net,
            fee,
            memo,
            created_ledger: now,
            expiry_ledger: now + EXPIRY_LEDGERS,
            claimed: false,
        };

        env.storage()
            .persistent()
            .set(&DataKey::Transfer(id), &transfer);

        // Append ID to outgoing
        let mut outgoing: Vec<u64> = env
            .storage()
            .persistent()
            .get(&DataKey::Outgoing(sender.clone()))
            .unwrap_or(Vec::new(&env));
        outgoing.push_back(id);
        env.storage()
            .persistent()
            .set(&DataKey::Outgoing(sender.clone()), &outgoing);

        // Append ID to incoming
        let mut incoming: Vec<u64> = env
            .storage()
            .persistent()
            .get(&DataKey::Incoming(recipient.clone()))
            .unwrap_or(Vec::new(&env));
        incoming.push_back(id);
        env.storage()
            .persistent()
            .set(&DataKey::Incoming(recipient.clone()), &incoming);

        // Update Stats
        let mut stats: Stats = env.storage().instance().get(&STATS).unwrap_or(Stats {
            total_transfers: 0,
            total_volume: 0,
            total_fees: 0,
        });
        stats.total_transfers += 1;
        stats.total_volume += net;
        stats.total_fees += fee;
        env.storage().instance().set(&STATS, &stats);

        // Emit event
        env.events()
            .publish((symbol_short!("send"), id, sender, recipient), net);

        id
    }

    /// Claim an incoming transfer.
    pub fn claim(env: Env, recipient: Address, transfer_id: u64) {
        recipient.require_auth();

        let mut transfer: Transfer = env
            .storage()
            .persistent()
            .get(&DataKey::Transfer(transfer_id))
            .unwrap_or_else(|| panic!("Transfer not found"));

        if transfer.recipient != recipient {
            panic!("Not your transfer");
        }

        if transfer.claimed {
            panic!("Already claimed");
        }

        transfer.claimed = true;
        env.storage()
            .persistent()
            .set(&DataKey::Transfer(transfer_id), &transfer);

        // Note: Transfer funds back here using the token client
        // let token = token::Client::new(&env, &env.current_contract_address());
        // token.transfer(&env.current_contract_address(), &recipient, &transfer.amount);

        // Emit event
        env.events()
            .publish((symbol_short!("claim"), transfer_id, recipient), transfer.amount);
    }

    /// Cancel an expired transfer.
    pub fn cancel(env: Env, sender: Address, transfer_id: u64) {
        sender.require_auth();

        let mut transfer: Transfer = env
            .storage()
            .persistent()
            .get(&DataKey::Transfer(transfer_id))
            .unwrap_or_else(|| panic!("Transfer not found"));

        if transfer.sender != sender {
            panic!("Not your transfer");
        }

        if transfer.claimed {
            panic!("Already claimed");
        }

        let now = env.ledger().sequence() as u64;
        if now < transfer.expiry_ledger {
            panic!("Not yet expired");
        }

        transfer.claimed = true;
        env.storage()
            .persistent()
            .set(&DataKey::Transfer(transfer_id), &transfer);

        // Note: Transfer full (amount + fee) back
        // let token = token::Client::new(&env, &env.current_contract_address());
        // let total = transfer.amount + transfer.fee;
        // token.transfer(&env.current_contract_address(), &sender, &total);

        // Emit event
        env.events()
            .publish((symbol_short!("cancel"), transfer_id, sender), ());
    }

    /// View a specific transfer
    pub fn get_transfer(env: Env, transfer_id: u64) -> Option<Transfer> {
        env.storage()
            .persistent()
            .get(&DataKey::Transfer(transfer_id))
    }

    /// Get incoming transfers for an address
    pub fn get_incoming(env: Env, recipient: Address) -> Vec<Transfer> {
        let ids: Vec<u64> = env
            .storage()
            .persistent()
            .get(&DataKey::Incoming(recipient))
            .unwrap_or(Vec::new(&env));
        let mut transfers = Vec::new(&env);
        for id in ids.iter() {
            if let Some(t) = env.storage().persistent().get(&DataKey::Transfer(id)) {
                transfers.push_back(t);
            }
        }
        transfers
    }

    /// Get outgoing transfers for an address
    pub fn get_outgoing(env: Env, sender: Address) -> Vec<Transfer> {
        let ids: Vec<u64> = env
            .storage()
            .persistent()
            .get(&DataKey::Outgoing(sender))
            .unwrap_or(Vec::new(&env));
        let mut transfers = Vec::new(&env);
        for id in ids.iter() {
            if let Some(t) = env.storage().persistent().get(&DataKey::Transfer(id)) {
                transfers.push_back(t);
            }
        }
        transfers
    }

    /// Get global stats
    pub fn get_stats(env: Env) -> Stats {
        env.storage().instance().get(&STATS).unwrap_or(Stats {
            total_transfers: 0,
            total_volume: 0,
            total_fees: 0,
        })
    }
}
