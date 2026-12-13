import { Coins } from "lucide-react";

import { cn } from "@/lib/utils";

interface CoinBalanceProps {
  balance: number;
  label?: string;
  className?: string;
}

/** The Love Coin balance chip shown at the top of the Quests and Store pages. */
export function CoinBalance({ balance, label = "Love Coins", className }: CoinBalanceProps) {
  return (
    <div
      className={cn(
        "inline-flex items-center gap-2.5 rounded-full border border-border bg-card px-4 py-2 page-shadow",
        className
      )}
    >
      <Coins className="h-5 w-5 text-brass" strokeWidth={1.75} aria-hidden="true" />
      <div className="leading-tight">
        <div className="text-base font-semibold tabular-nums text-foreground">{balance}</div>
        <div className="text-[11px] uppercase tracking-wider text-muted-foreground">{label}</div>
      </div>
    </div>
  );
}
