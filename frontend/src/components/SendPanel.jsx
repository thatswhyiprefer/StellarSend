import { useState } from "react"
import { Input } from "@/components/ui/input"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog"
import { useToast } from "@/hooks/use-toast"
import FeeComparison from "./FeeComparison"
import ShimmerButton from "@/components/magicui/ShimmerButton"
import { xlmToStroops, cn } from "@/lib/utils"

export default function SendPanel({ onSend }) {
  const [recipient, setRecipient] = useState("")
  const [amount, setAmount] = useState("")
  const [memo, setMemo] = useState("")
  const [isSending, setIsSending] = useState(false)
  const [successId, setSuccessId] = useState(null)
  const { toast } = useToast()

  const isValidAddress = recipient.startsWith("G") && recipient.length === 56
  const isValidAmount = parseFloat(amount) > 0
  const isMemoValid = memo.length <= 60

  const handleSend = async () => {
    if (!isValidAddress || !isValidAmount || !isMemoValid) return
    setIsSending(true)
    try {
      const id = await onSend(recipient, xlmToStroops(amount), memo)
      setSuccessId(id)
      setRecipient("")
      setAmount("")
      setMemo("")
      toast({
        title: "Transfer Sent! 🎉",
        description: `Transfer #${id} sent successfully ✓`,
      })
    } catch (e) {
      toast({
        title: "Transaction failed",
        description: e.message,
        variant: "destructive",
      })
    } finally {
      setIsSending(false)
    }
  }

  return (
    <div className="max-w-md mx-auto p-2">
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1 font-sans">
            Recipient Wallet Address
          </label>
          <Input
            placeholder="G..."
            value={recipient}
            onChange={(e) => setRecipient(e.target.value)}
            className="font-mono border-slate-200 focus-visible:ring-teal-500 rounded-xl"
          />
        </div>

        <div>
           <label className="block text-sm font-medium text-slate-700 mb-1 font-sans">
            Amount (XLM)
          </label>
          <Input
            type="number"
            min="1"
            placeholder="0.00"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="font-mono border-slate-200 focus-visible:ring-teal-500 rounded-xl"
          />
        </div>

        <div>
           <div className="flex justify-between items-center mb-1">
            <label className="block text-sm font-medium text-slate-700 font-sans">
              Add a note (optional)
            </label>
            <span className={cn("text-xs font-mono", memo.length > 60 ? "text-rose-500" : "text-slate-400")}>
               {memo.length}/60
            </span>
           </div>
           <textarea
             maxLength={65}
             rows={2}
             className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 font-sans"
             placeholder="For your birthday 🎂"
             value={memo}
             onChange={(e) => setMemo(e.target.value)}
           />
        </div>

        {amount && isValidAmount && (
          <FeeComparison amountStr={amount} />
        )}

        <div className="pt-4">
          <ShimmerButton
            className="w-full shadow-lg h-14"
            shimmerColor="#0D9488"
            background="#ffffff"
            disabled={!isValidAddress || !isValidAmount || !isMemoValid || isSending}
            onClick={handleSend}
          >
            <span className="text-teal-700 font-semibold text-lg font-sans">
              {isSending ? "Sending..." : "Send Money →"}
            </span>
          </ShimmerButton>
        </div>
      </div>

      <Dialog open={!!successId} onOpenChange={() => setSuccessId(null)}>
        <DialogContent className="sm:max-w-md rounded-2xl border-amber-50">
          <DialogHeader>
            <DialogTitle className="text-2xl font-serif text-teal-800">Transfer Sent! 🎉</DialogTitle>
            <DialogDescription className="text-slate-600 font-sans pt-2">
              Transfer #{successId} is locked and ready to claim. Share your wallet address with the recipient.
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-center p-4 my-2 bg-teal-50 rounded-xl border border-teal-100">
             <span className="font-mono text-xl text-teal-900 font-bold">{successId}</span>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
