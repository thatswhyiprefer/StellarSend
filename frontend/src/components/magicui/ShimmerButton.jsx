import React from "react";
import { cn } from "@/lib/utils";

const ShimmerButton = React.forwardRef(
  (
    {
      shimmerColor = "#ffffff",
      shimmerSize = "0.05em",
      shimmerDuration = "3s",
      borderRadius = "100px",
      background = "rgba(0, 0, 0, 1)",
      className,
      children,
      disabled,
      ...props
    },
    ref,
  ) => {
    return (
      <button
        style={{
          "--spread": "90deg",
          "--shimmer-color": shimmerColor,
          "--radius": borderRadius,
          "--speed": shimmerDuration,
          "--cut": shimmerSize,
          "--bg": background,
        }}
        disabled={disabled}
        className={cn(
          "group relative z-0 flex cursor-pointer items-center justify-center overflow-hidden whitespace-nowrap border border-white/10 px-6 py-3 text-white [background:var(--bg)] [border-radius:var(--radius)] transition-all duration-300 hover:scale-[1.02] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500/50 focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100",
          className,
        )}
        ref={ref}
        {...props}
      >
        <div className="absolute inset-0 -z-30 blur-[2px] [background:var(--bg)]" />
        <div
          className={cn(
            "absolute inset-0 -z-20",
            "[--conic-position:from_0deg_at_50%_50%] [--conic-bg:conic-gradient(from_var(--conic-position),transparent_20%,var(--shimmer-color)_20%_80%,transparent_80%)]",
            "[background:var(--conic-bg)]",
            !disabled && "animate-[shimmer_var(--speed)_linear_infinite]",
            disabled && "opacity-0"
          )}
        />
        <div className="absolute inset-[var(--cut)] -z-10 [background:var(--bg)] [border-radius:var(--radius)]" />
        {children}
      </button>
    );
  },
);

ShimmerButton.displayName = "ShimmerButton";

export default ShimmerButton;
