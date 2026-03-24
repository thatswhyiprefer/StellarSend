import * as SorobanClient from "soroban-client"
import {
  isConnected,
  requestAccess,
  signTransaction,
} from "@stellar/freighter-api"

export const getServer = () =>
  new SorobanClient.Server(import.meta.env.VITE_SOROBAN_RPC_URL)

export async function connectWallet() {
  if (await isConnected()) {
    const { address, error } = await requestAccess()
    if (error) {
       throw new Error(error)
    }
    return address
  }
  throw new Error("Please install the Freighter wallet extension.")
}

export async function simulateCall(method, args) {
  const server = getServer()
  const contract = new SorobanClient.Contract(import.meta.env.VITE_CONTRACT_ID)
  
  // Real implementation involves preparing transaction, simulating, and decoding response
  // Assuming testnet / generic implementation for simplicity.
  const tx = new SorobanClient.TransactionBuilder(
    await server.getAccount("GA7YGBO3A6SBNGBOKQG7S7A2726YZIMZYCHYY4D5TNYZ26RRYI5E64I3"),
    { fee: "100", networkPassphrase: import.meta.env.VITE_NETWORK_PASSPHRASE }
  )
    .addOperation(contract.call(method, ...args))
    .setTimeout(30)
    .build()

  const sim = await server.simulateTransaction(tx)
  if (sim.error) throw new Error(sim.error)
  if (!sim.result || !sim.result.retval) return null
  return sim.result.retval
}

export async function invokeContract(method, args, signer) {
  const server = getServer()
  const contract = new SorobanClient.Contract(import.meta.env.VITE_CONTRACT_ID)

  let source = await server.getAccount(signer)

  const tx = new SorobanClient.TransactionBuilder(source, {
    fee: "100",
    networkPassphrase: import.meta.env.VITE_NETWORK_PASSPHRASE,
  })
    .addOperation(contract.call(method, ...args))
    .setTimeout(30)
    .build()

  const prepared = await server.prepareTransaction(tx)
  const signed = await signTransaction(prepared.toXDR(), {
    networkPassphrase: import.meta.env.VITE_NETWORK_PASSPHRASE,
  })

  const txToSubmit = SorobanClient.TransactionBuilder.fromXDR(
    signed,
    import.meta.env.VITE_NETWORK_PASSPHRASE
  )
  const _sim = await server.simulateTransaction(txToSubmit) // to get events etc. Wait, we usually submit straight.
  
  const response = await server.sendTransaction(txToSubmit)
  if (response.status === "ERROR") {
    throw new Error("Transaction failed")
  }
  
  let txResult = await server.getTransaction(response.hash)
  while (txResult.status === "NOT_FOUND") {
    await new Promise((r) => setTimeout(r, 1000))
    txResult = await server.getTransaction(response.hash)
  }

  if (txResult.status === "SUCCESS") {
    return txResult
  } else {
    throw new Error("Transaction cancelled or failed")
  }
}
