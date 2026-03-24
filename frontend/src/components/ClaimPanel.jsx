import { ShieldAlert, Globe } from "lucide-react"

export default function ClaimPanel({ transfers, currentLedger, onClaim, address }) {
  if (!address) {
    return (
      <div className="py-20 text-center px-4">
        <Globe className="w-16 h-16 text-teal-200 mx-auto mb-6" />
        <h3 className="text-2xl font-serif text-slate-700 mb-2">Connect your wallet</h3>
        <p className="text-slate-500 font-sans max-w-sm mx-auto">
          Connect your Freighter wallet to see incoming transfers waiting for you.
        </p>
      </div>
    )
  }

  const pending = transfers.filter(t => !t.claimed)

  if (pending.length === 0) {
    return (
      <div className="py-20 text-center px-4">
        <ShieldAlert className="w-16 h-16 text-amber-200 mx-auto mb-6" />
        <h3 className="text-2xl font-serif text-slate-700 mb-2">No pending transfers</h3>
        <p className="text-slate-500 font-sans max-w-sm mx-auto">
          Share your Stellar wallet address (<b>{address}</b>) to receive money instantly with near-zero fees.
        </p>
      </div>
    )
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6 pt-4">
      <h3 className="text-2xl font-serif text-slate-800 px-2 pl-4 border-l-4 border-teal-500">
        You have {pending.length} pending transfer{pending.length !== 1 && 's'}
      </h3>
      <div className="space-y-4">
        {pending.map(t => (
          <TransferCard 
            key={t.id} 
            transfer={t} 
            currentLedger={currentLedger} 
            onClaim={onClaim}
            currentUser={address}
          />
        ))}
      </div>
    </div>
  )
}
