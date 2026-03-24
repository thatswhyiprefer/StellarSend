import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import TransferCard from "./TransferCard"
import BlurFade from "@/components/magicui/BlurFade"

export default function TransferHistory({ sent, received, currentLedger, address, onCancel }) {
  return (
    <div className="max-w-3xl mx-auto py-4">
      <Tabs defaultValue="sent" className="w-full">
        <TabsList className="grid w-full grid-cols-2 mb-8 bg-slate-100/50 p-1 rounded-xl">
          <TabsTrigger value="sent" className="rounded-lg data-[state=active]:bg-white data-[state=active]:text-teal-700 data-[state=active]:shadow-sm">Sent</TabsTrigger>
          <TabsTrigger value="received" className="rounded-lg data-[state=active]:bg-white data-[state=active]:text-teal-700 data-[state=active]:shadow-sm">Received</TabsTrigger>
        </TabsList>
        
        <TabsContent value="sent" className="space-y-4">
          {sent.length === 0 ? (
            <div className="text-center py-12 text-slate-400 font-sans">No sent transfers yet.</div>
          ) : (
            sent.map((t, i) => (
              <BlurFade key={t.id} delay={i * 0.08}>
                <TransferCard 
                  transfer={t} 
                  currentLedger={currentLedger} 
                  isCompact={true} 
                  type="sent"
                  currentUser={address}
                  onCancel={onCancel}
                />
              </BlurFade>
            ))
          )}
        </TabsContent>
        
        <TabsContent value="received" className="space-y-4">
           {received.length === 0 ? (
            <div className="text-center py-12 text-slate-400 font-sans">No received transfers yet.</div>
          ) : (
            received.map((t, i) => (
              <BlurFade key={t.id} delay={i * 0.08}>
                <TransferCard 
                  transfer={t} 
                  currentLedger={currentLedger} 
                  isCompact={true} 
                  type="received"
                  currentUser={address}
                />
              </BlurFade>
            ))
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}
