import { Separator } from "@/components/ui/separator"

export default function FeeComparison({ amountStr }) {
  const amount = parseFloat(amountStr) || 0;
  if (amount <= 0) return null;

  const fee = amount * 0.001; // 0.1%
  const receives = amount - fee;
  
  const wuFee = amount * 0.062; // 6.2%
  const mgFee = amount * 0.050; // 5.0%
  const saves = wuFee - fee;

  return (
    <div className="mt-6 bg-[#FFFEF9] p-5 rounded-xl border border-amber-100 shadow-sm space-y-3 font-sans">
      <div className="flex justify-between text-sm text-slate-600">
        <span>You send:</span>
        <span className="font-mono font-medium">{amount.toFixed(4)} XLM</span>
      </div>
      <div className="flex justify-between text-sm text-slate-400">
        <span>StellarSend fee (0.1%):</span>
        <span className="font-mono">{fee.toFixed(4)} XLM</span>
      </div>
      <Separator className="bg-amber-100/50" />
      <div className="flex justify-between text-base font-semibold text-teal-700">
        <span>Recipient receives:</span>
        <span className="font-mono text-lg">{receives.toFixed(4)} XLM</span>
      </div>
      <Separator className="bg-amber-100/50" />
      <div className="flex justify-between text-xs text-rose-400/80">
        <span>Western Union would charge:</span>
        <span className="font-mono">{wuFee.toFixed(4)} XLM (6.2%)</span>
      </div>
      <div className="flex justify-between text-xs text-rose-400/80">
        <span>MoneyGram would charge:</span>
        <span className="font-mono">{mgFee.toFixed(4)} XLM (5.0%)</span>
      </div>
      <div className="pt-2 flex justify-between text-sm font-bold text-emerald-600">
        <span>You save:</span>
        <span className="font-mono">{saves.toFixed(4)} XLM 💚</span>
      </div>
    </div>
  )
}
