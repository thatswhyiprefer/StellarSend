import { CheckCircle2, Clock, XCircle } from "lucide-react"
import { ledgerToTimeAgo } from "@/lib/utils"
import ShimmerButton from "@/components/magicui/ShimmerButton"

export default function TransferTracker({ transfer, currentLedger, isSender, onCancel }) {
  const isExpired = currentLedger >= transfer.expiry_ledger
  const isClaimed = transfer.claimed

  return (
    <div className="p-4 space-y-8 font-sans">
      <div className="relative border-l-2 border-teal-100 pl-6 ml-3 space-y-8">
        {/* Step 1: Sent */}
        <div className="relative">
          <div className="absolute -left-[35px] bg-[#FFFEF9] p-1 rounded-full text-emerald-500">
            <CheckCircle2 className="w-6 h-6 fill-emerald-100" />
          </div>
          <div>
            <h4 className="font-semibold text-slate-800">Sent</h4>
            <p className="text-sm text-slate-500">{ledgerToTimeAgo(transfer.created_ledger, currentLedger)}</p>
          </div>
        </div>

        {/* Step 2: Pending/Expired */}
        <div className="relative">
          <div className="absolute -left-[35px] bg-[#FFFEF9] p-1 rounded-full text-amber-500">
            {isClaimed ? (
               <CheckCircle2 className="w-6 h-6 fill-emerald-100 text-emerald-500" />
            ) : isExpired ? (
               <XCircle className="w-6 h-6 text-rose-500 fill-rose-100" />
            ) : (
               <Clock className="w-6 h-6 fill-amber-100" />
            )}
          </div>
          <div>
            <h4 className="font-semibold text-slate-800">
              {isClaimed ? "Claim Processed" : isExpired ? "Expired" : "Pending Claim"}
            </h4>
            {!isClaimed && !isExpired && (
                <p className="text-sm text-slate-500">
                  Waiting for recipient
                </p>
            )}
            {isExpired && !isClaimed && (
                <p className="text-sm text-rose-500">Transfer validity expired</p>
            )}
          </div>
        </div>

        {/* Step 3: Claimed */}
        <div className="relative">
          <div className="absolute -left-[35px] bg-[#FFFEF9] p-1 rounded-full text-slate-300">
             {isClaimed ? (
               <CheckCircle2 className="w-6 h-6 text-emerald-500 fill-emerald-100" />
             ) : (
               <div className="w-6 h-6 rounded-full border-2 border-slate-200 bg-slate-50 flex items-center justify-center">
                 <span className="w-2 h-2 rounded-full bg-slate-300"></span>
               </div>
             )}
          </div>
          <div>
            <h4 className={`font-semibold ${isClaimed ? 'text-slate-800' : 'text-slate-400'}`}>Claimed</h4>
            {!isClaimed && (
               <p className="text-sm text-slate-400">Funds are locked 🔒</p>
            )}
          </div>
        </div>
      </div>

      {isSender && isExpired && !isClaimed && (
        <div className="mt-8 pt-4 border-t border-slate-100">
           <ShimmerButton 
              className="w-full"
              shimmerColor="#F43F5E"
              background="#ffffff"
              onClick={() => onCancel(transfer.id)}
           >
             <span className="text-rose-600 font-semibold font-sans">Cancel & Refund</span>
           </ShimmerButton>
        </div>
      )}
    </div>
  )
}
