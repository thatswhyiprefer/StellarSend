import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { connectWallet } from "@/lib/stellar"
import { truncateAddress } from "@/lib/utils"

export default function Header({ address, setAddress }) {
  const handleConnect = async () => {
    try {
      const pubKey = await connectWallet()
      setAddress(pubKey)
    } catch (e) {
      alert(e.message)
    }
  }

  return (
    <header className="flex justify-between items-center py-6 px-8 bg-[#FFFEF9] shadow-sm border-b border-amber-50">
      <div className="flex flex-col">
        <div className="flex items-center gap-2">
          <span className="text-2xl">🌍</span>
          <h1 className="text-2xl font-bold text-teal-600 font-serif">StellarSend</h1>
        </div>
        <p className="text-sm text-slate-500 mt-1 font-sans">Fast. Cheap. Human.</p>
      </div>
      <div className="flex items-center gap-4">
        <Badge variant="outline" className="text-amber-600 border-amber-600/30 bg-amber-50">Testnet</Badge>
        {address ? (
          <div className="flex items-center gap-2 px-4 py-2 bg-teal-50 text-teal-800 rounded-full text-sm font-mono border border-teal-100 shadow-sm">
             <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
             {truncateAddress(address)}
          </div>
        ) : (
          <Button onClick={handleConnect} className="bg-teal-600 hover:bg-teal-700 text-white rounded-full shadow-md font-medium px-6">
            Connect Wallet
          </Button>
        )}
      </div>
    </header>
  )
}
