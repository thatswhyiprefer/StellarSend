import { clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs) {
  return twMerge(clsx(inputs))
}

export function stroopsToXlm(s) {
  if (!s) return "0.0000"
  return (Number(s) / 10_000_000).toFixed(4)
}

export function xlmToStroops(x) {
  if (!x) return 0
  return Math.floor(parseFloat(x) * 10_000_000)
}

export function truncateAddress(a) {
  if (!a) return ""
  return a.slice(0, 4) + "..." + a.slice(-4)
}

export function ledgerToTimeAgo(ledger, currentLedger) {
  if (!ledger || !currentLedger) return "recently"
  const secs = Math.max(0, (currentLedger - ledger) * 6)
  if (secs < 60) return `${secs}s ago`
  if (secs < 3600) return `${Math.floor(secs / 60)}m ago`
  if (secs < 86400) return `${Math.floor(secs / 3600)}h ago`
  return `${Math.floor(secs / 86400)}d ago`
}
