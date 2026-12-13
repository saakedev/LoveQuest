import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface OwnedCoupon {
  /** One entry per purchase, so a coupon can be bought again after it is used. */
  entryId: string;
  couponId: string;
  title: string;
  cost: number;
  purchasedAt: string;
  redeemedAt?: string;
  note?: string;
}

interface CouponWalletState {
  owned: OwnedCoupon[];
  addPurchase: (coupon: { id: string; title: string; cost: number }) => OwnedCoupon;
  redeem: (entryId: string, note?: string) => OwnedCoupon | null;
}

export const useCouponWallet = create<CouponWalletState>()(
  persist(
    (set, get) => ({
      owned: [],
      addPurchase: ({ id, title, cost }) => {
        const entry: OwnedCoupon = {
          entryId: `${id}-${Date.now().toString(36)}`,
          couponId: id,
          title,
          cost,
          purchasedAt: new Date().toISOString(),
        };
        set({ owned: [entry, ...get().owned] });
        return entry;
      },
      redeem: (entryId, note) => {
        const entry = get().owned.find((e) => e.entryId === entryId);
        if (!entry || entry.redeemedAt) return null;
        const redeemed = { ...entry, redeemedAt: new Date().toISOString(), note: note?.trim() || undefined };
        set({ owned: get().owned.map((e) => (e.entryId === entryId ? redeemed : e)) });
        return redeemed;
      },
    }),
    { name: 'lovequest-coupon-wallet', version: 1 }
  )
);

/** Unused coupons first (newest purchase first), then used ones (most recently used first). */
export function sortWallet(owned: OwnedCoupon[]): OwnedCoupon[] {
  const unused = owned.filter((e) => !e.redeemedAt).sort((a, b) => b.purchasedAt.localeCompare(a.purchasedAt));
  const used = owned.filter((e) => e.redeemedAt).sort((a, b) => b.redeemedAt!.localeCompare(a.redeemedAt!));
  return [...unused, ...used];
}

/** Coupon ids that have a bought-but-unused copy in the wallet. */
export function unusedCouponIds(owned: OwnedCoupon[]): Set<string> {
  return new Set(owned.filter((e) => !e.redeemedAt).map((e) => e.couponId));
}
