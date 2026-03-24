import { useEffect, useState } from "react"
import Header from "./components/Header"
import HeroStats from "./components/HeroStats"
import SendPanel from "./components/SendPanel"
import ClaimPanel from "./components/ClaimPanel"
import TransferHistory from "./components/TransferHistory"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Toaster } from "@/components/ui/toaster"
import { useToast } from "@/hooks/use-toast"
import confetti from "canvas-confetti"

export default function App() {
  const [address, setAddress] = useState("")
  const [currentLedger, setCurrentLedger] = useState(0) // Mocked or fetched
  const [stats, setStats] = useState({ totalTransfers: 0, totalVolume: 0, totalFees: 0 })
  const [incoming, setIncoming] = useState([])
  const [outgoing, setOutgoing] = useState([])
  const { toast } = useToast()

  useEffect(() => {
    setStats({ totalTransfers: 1240, totalVolume: 15420.50, totalFees: 15.42 })
    setCurrentLedger(Date.now() / 6000) // Mocking ledger
  }, [])

  useEffect(() => {
    if (address) {
       // Mock data
       setTimeout(() => {
         setIncoming([
           { id: 101, sender: "GC7V...", recipient: address, amount: 1198800000, fee: 1200000, memo: "For your birthday 🎂", created_ledger: (Date.now() / 6000) - 1200, expiry_ledger: (Date.now() / 6000) + 1000000, claimed: false }
         ])
         setOutgoing([
           { id: 98, sender: address, recipient: "GAB2...", amount: 500000000, fee: 500000, memo: "", created_ledger: (Date.now() / 6000) - 20000, expiry_ledger: (Date.now() / 6000) + 1000000, claimed: true }
         ])
       }, 0)
    }
  }, [address])

  // eslint-disable-next-line no-unused-vars
  const handleSend = async (_recipient, _amountStr, _memo) => {
     // await invokeContract("send", [address, recipient, amountStr, memo], address)
     return new Promise((resolve) => setTimeout(() => resolve(Math.floor(Math.random()*1000)), 1000))
  }

  const handleClaim = async (id) => {
     // await invokeContract("claim", [address, id], address)
     confetti({
       particleCount: 100,
       spread: 70,
       origin: { y: 0.6 }
     })
     toast({
       title: "🎉 Claimed!",
       description: "XLM is now in your wallet.",
     })
     setIncoming(incoming.map(t => t.id === id ? { ...t, claimed: true } : t))
  }

  const handleCancel = async (id) => {
     // await invokeContract("cancel", [address, id], address)
     toast({
       title: "Transfer cancelled",
       description: "XLM refunded.",
     })
     setOutgoing(outgoing.map(t => t.id === id ? { ...t, claimed: true } : t))
  }

  return (
    <div className="min-h-screen bg-[#FAFAF7] font-sans text-slate-900 pb-20">
      <Header address={address} setAddress={setAddress} />
      <main className="px-4">
        <HeroStats stats={stats} />
        
        <div className="max-w-3xl mx-auto shadow-xl shadow-teal-900/5 rounded-3xl bg-white border border-teal-50 overflow-hidden">
          <Tabs defaultValue="send" className="w-full">
            <div className="bg-slate-50/50 p-2 border-b border-slate-100">
               <TabsList className="grid w-full grid-cols-3 h-14 bg-transparent gap-2">
                 <TabsTrigger value="send" className="rounded-xl data-[state=active]:bg-white data-[state=active]:text-teal-700 data-[state=active]:shadow-sm font-medium text-slate-500">Send Money</TabsTrigger>
                 <TabsTrigger value="claim" className="rounded-xl data-[state=active]:bg-white data-[state=active]:text-teal-700 data-[state=active]:shadow-sm font-medium text-slate-500">Claim Transfer</TabsTrigger>
                 <TabsTrigger value="history" className="rounded-xl data-[state=active]:bg-white data-[state=active]:text-teal-700 data-[state=active]:shadow-sm font-medium text-slate-500">History</TabsTrigger>
               </TabsList>
            </div>
            
            <div className="p-6">
              <TabsContent value="send" className="mt-0">
                <SendPanel onSend={handleSend} />
              </TabsContent>
              
              <TabsContent value="claim" className="mt-0 tracking-wide">
                <ClaimPanel 
                  transfers={incoming} 
                  currentLedger={currentLedger} 
                  onClaim={handleClaim}
                  address={address}
                />
              </TabsContent>
              
              <TabsContent value="history" className="mt-0">
                <TransferHistory 
                  sent={outgoing} 
                  received={incoming} 
                  currentLedger={currentLedger} 
                  address={address}
                  onCancel={handleCancel}
                />
              </TabsContent>
            </div>
          </Tabs>
        </div>
      </main>
      <Toaster />
    </div>
  )
}
