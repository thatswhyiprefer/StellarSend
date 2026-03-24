import React from "react";
import { cn } from "@/lib/utils";

export default function AnimatedGradientText({
  children,
  className,
}) {
  return (
    <div
      className={cn(
        "group relative mx-auto flex max-w-fit flex-row items-center justify-center rounded-2xl bg-white/40 px-4 py-1.5 text-sm font-medium shadow-[inset_0_-8px_10px_#8fdfff1f] backdrop-blur-sm transition-shadow duration-500 ease-out hover:shadow-[inset_0_-5px_10px_#8fdfff3f] ",
        className,
      )}
    >
      <div
        className={cn(
          "absolute inset-0 block h-full w-full animate-gradient bg-[linear-gradient(to_right,#0D9488,#F59E0B,#0D9488)] bg-[length:200%_auto] [clip-path:inset(0_0_0_0_round_calc(1rem-1px))] opacity-20",
        )}
      />
      <span className="inline-block bg-[linear-gradient(to_right,#0D9488,#F59E0B,#0D9488)] bg-[length:200%_auto] bg-clip-text text-transparent animate-gradient font-bold">
        {children}
      </span>
    </div>
  );
}
