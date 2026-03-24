import React, { useState } from "react"
import { truncateAddress, stroopsToXlm, ledgerToTimeAgo } from "@/lib/utils"
import ShimmerButton from "@/components/magicui/ShimmerButton"
import BorderBeam from "@/components/magicui/BorderBeam"
import { Card, CardContent } from "@/components/ui/card"
import TransferTracker from "./TransferTracker"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

export default function TransferCard({ 
  transfer, 
  currentLedger, 
  isCompact = false, 
  type = "received",
  onClaim,
  onCancel,
  currentUser
}) {
  const [expanded, setExpanded] = useState(false)
  
  const amountXlm = stroopsToXlm(transfer.amount)
  const timeAgo = ledgerToTimeAgo(transfer.created_ledger, currentLedger)
  
  const isSender = transfer.sender === currentUser
  const isExpired = currentLedger >= transfer.expiry_ledger
  
  if (isCompact) {
    let statusBadge = null
    if (transfer.claimed) {
      statusBadge = <Badge variant="outline" className="text-emerald-600 border-emerald-200 bg-emerald-50">Claimed</Badge>
    } else if (isExpired) {
      statusBadge = <Badge variant="outline" className="text-slate-500 border-slate-200 bg-slate-50">Expired</Badge>
    } else {
      statusBadge = <Badge variant="outline" className="text-amber-600 border-amber-200 bg-amber-50">Pending Claim</Badge>
    }

    return (
      <>
        <div 
          onClick={() => setExpanded(true)}
          className="group flex flex-col sm:flex-row justify-between items-start sm:items-center p-4 bg-[#FFFEF9] border border-amber-50 rounded-xl shadow-sm hover:shadow-md transition-shadow cursor-pointer mb-3 relative overflow-hidden"
        >
          <div className="flex items-center gap-4 w-full sm:w-auto">
            <div className={`p-3 rounded-full ${type === "sent" ? "bg-teal-50 text-teal-600" : "bg-amber-50 text-amber-600"}`}>
               {type === "sent" ? <span className="text-lg">↑</span> : <span className="text-lg">↓</span>}
            </div>
            <div>
              <div className="text-sm text-slate-500 font-sans">
                {type === "sent" ? "To: " : "From: "}
                <span className="font-mono text-slate-800">{truncateAddress(type === "sent" ? transfer.recipient : transfer.sender)}</span>
              </div>
              <div className="font-mono font-bold text-teal-800 text-lg mt-0.5">{amountXlm} XLM</div>
              {transfer.memo && (
                <div className="italic text-amber-600/80 text-sm mt-1">"{transfer.memo}"</div>
              )}
            </div>
          </div>
          <div className="flex flex-row sm:flex-col items-center sm:items-end justify-between w-full sm:w-auto mt-4 sm:mt-0 gap-2">
            {statusBadge}
            <span className="text-xs text-slate-400 font-sans">{timeAgo}</span>
          </div>
        </div>

        <Dialog open={expanded} onOpenChange={setExpanded}>
          <DialogContent className="sm:max-w-md rounded-2xl border-amber-50">
            <DialogHeader>
              <DialogTitle className="text-xl font-serif text-teal-800">Transfer Details</DialogTitle>
            </DialogHeader>
            <TransferTracker 
               transfer={transfer} 
               currentLedger={currentLedger} 
               isSender={isSender} 
               onCancel={onCancel}
            />
          </DialogContent>
        </Dialog>
      </>
    )
  }

  return (
    <Card className="relative overflow-hidden bg-[#FFFEF9] border-amber-100 shadow-md rounded-2xl mb-4 group transition-all hover:scale-[1.01]">
      <BorderBeam size={400} duration={8} colorFrom="#10B981" colorTo="#0D9488" />
      <CardContent className="p-6 relative z-10">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="space-y-2">
             <div className="text-sm text-slate-500 font-sans">
               From: <span className="font-mono font-medium text-slate-700">{truncateAddress(transfer.sender)}</span>
             </div>
             <div className="text-4xl md:text-5xl font-bold font-mono text-teal-700 tracking-tight">
               {amountXlm} <span className="text-2xl text-teal-700/70">XLM</span>
             </div>
             {transfer.memo && (
                <div className="italic text-amber-600 text-base mt-2">"{transfer.memo}"</div>
             )}
             <div className="text-xs text-slate-400 mt-2">Sent {timeAgo}</div>
          </div>
          <div className="w-full md:w-auto">
             <ShimmerButton 
               className="w-full md:w-auto px-8"
               shimmerColor="#0D9488" 
               background="#ffffff"
               onClick={() => onClaim(transfer.id)}
             >
                <span className="text-teal-700 font-semibold text-lg font-sans">Claim Now →</span>
             </ShimmerButton>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
